import { ArrowLeftRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { recipeImageSrc } from "@/components/recipes/meal-images";
import { LogMenuDialog } from "@/components/week-plan/log-menu-dialog";
import { RemoveEntryButton } from "@/components/week-plan/remove-entry-button";
import { recipePath, recipesForMeal } from "@/lib/routes";
import { skipImageOptimization } from "@/lib/rules/upload";
import type { WeekDay } from "@/lib/rules/week-plan";
import { cn } from "@/lib/utils";
import {
  MEAL_SLOT_LABELS,
  MEAL_SLOT_RECIPE_MEAL,
  dayLabel,
  isSauceSlot,
  type MealSlot,
} from "@/lib/schemas/meal-plan";
import type { WeekPlanEntry } from "@/lib/services/week-plan";

type WeekDayCardProps = {
  day: WeekDay<WeekPlanEntry>;
  /**
   * Idag (svensk tid) om matdagboken är startad – då finns **Jag åt det här**
   * på måltiderna. Null: ingen matdagbok, inga knappar.
   */
  diaryToday: string | null;
};

/** Receptlistan för platsen, med dag och plats så att de är förvalda i receptet. */
function chooseRecipeHref(day: number, slot: MealSlot): string {
  return recipesForMeal(MEAL_SLOT_RECIPE_MEAL[slot], { day, slot });
}

/**
 * En dag i menyn: alla måltider, med recept eller **Lägg till**. Det är
 * frivilligt att fylla i – tomma måltider kommer inte med i inköpslistan.
 * Lunch och middag har var sin valfri kall sås, indragen under måltiden.
 */
export function WeekDayCard({ day, diaryToday }: WeekDayCardProps) {
  const name = dayLabel(day.day);
  const headingId = `dag-${day.day}-rubrik`;
  const mealCount = day.slots.filter(({ entry }) => entry).length;

  return (
    <section
      id={`dag-${day.day}`}
      aria-labelledby={headingId}
      className="scroll-mt-24 rounded-2xl bg-card p-3 text-card-foreground shadow-md sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 id={headingId} className="font-heading text-lg font-semibold">
          {name}
        </h2>
        {diaryToday && mealCount > 0 && (
          <LogMenuDialog
            kind="day"
            day={day.day}
            mealCount={mealCount}
            today={diaryToday}
            title={`Allt från ${name}`}
            label={`Jag åt allt från ${name} – logga i matdagboken`}
            buttonText="Jag åt allt"
          />
        )}
      </div>
      {/* Här kommer dagens kcal (#33). */}

      <ul className="mt-1 divide-y divide-divider sm:mt-2">
        {day.slots.map(({ slot, entry }) => {
          const slotLabel = MEAL_SLOT_LABELS[slot];
          const place = `${name.toLowerCase()}, ${slotLabel.toLowerCase()}`;
          const sauce = isSauceSlot(slot);

          if (!entry) {
            return (
              <li key={slot}>
                <Link
                  href={chooseRecipeHref(day.day, slot)}
                  aria-label={`Lägg till ${place}`}
                  // Ingen hoverbakgrund: secondary som text är bara kontrollerad mot card.
                  className={cn(
                    "group flex items-center justify-between gap-3 rounded-md py-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:py-2",
                    sauce ? "min-h-11 pl-4" : "min-h-11 sm:min-h-14",
                  )}
                >
                  <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {slotLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 pr-2 text-sm font-medium text-secondary underline-offset-4 group-hover:underline">
                    <Plus aria-hidden className="size-4" />
                    {sauce ? "Lägg till sås" : "Lägg till"}
                  </span>
                </Link>
              </li>
            );
          }

          const { recipe } = entry;
          const imageSrc = recipeImageSrc(recipe);
          return (
            <li
              key={slot}
              className={cn(
                "flex items-center gap-1 py-1 sm:py-2",
                sauce ? "min-h-11 pl-4" : "min-h-14",
              )}
            >
              {/* Bilden illustrerar titeln bredvid – ingen alt-text behövs. */}
              <div
                className={cn(
                  "relative mr-1 shrink-0 overflow-hidden rounded-lg bg-muted sm:mr-2",
                  sauce ? "size-8 sm:size-10" : "size-11 sm:size-14",
                )}
              >
                <Image
                  src={imageSrc}
                  alt=""
                  fill
                  unoptimized={skipImageOptimization(imageSrc)}
                  sizes={
                    sauce
                      ? "(min-width: 640px) 40px, 32px"
                      : "(min-width: 640px) 56px, 44px"
                  }
                  // Förstorad lite: måltidsbilderna har rundade hörn och en kant.
                  className="scale-105 object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {slotLabel}
                </p>
                {recipe.published ? (
                  <Link
                    href={recipePath(recipe.slug)}
                    className="font-medium underline-offset-4 hover:underline max-sm:text-sm max-sm:wrap-anywhere"
                  >
                    {recipe.title}
                  </Link>
                ) : (
                  <p className="font-medium max-sm:text-sm max-sm:wrap-anywhere">
                    {recipe.title}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  {recipe.published
                    ? `ca ${recipe.kcal} kcal`
                    : "Receptet finns inte längre – byt ut det"}
                </p>
                {diaryToday && (
                  <LogMenuDialog
                    kind="entry"
                    entryId={entry.id}
                    today={diaryToday}
                    title={recipe.title}
                    label={`Jag åt ${recipe.title} (${place}) – logga i matdagboken`}
                    buttonText="Jag åt det här"
                    className="-mb-2"
                  />
                )}
              </div>
              <Link
                href={chooseRecipeHref(day.day, slot)}
                aria-label={`Byt ${recipe.title} (${place})`}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <ArrowLeftRight aria-hidden className="size-5" />
              </Link>
              <RemoveEntryButton
                entryId={entry.id}
                label={`Ta bort ${recipe.title} från ${place}`}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
