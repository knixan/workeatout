import { ArrowLeftRight, Plus } from "lucide-react";
import Link from "next/link";

import { RemoveEntryButton } from "@/components/week-plan/remove-entry-button";
import { recipePath, recipesForMeal } from "@/lib/routes";
import { formatDayMonth } from "@/lib/rules/week";
import type { WeekDay } from "@/lib/rules/week-plan";
import {
  MEAL_SLOT_LABELS,
  MEAL_SLOT_RECIPE_MEAL,
  dayLabel,
  type MealSlot,
} from "@/lib/schemas/meal-plan";
import type { WeekPlanEntry } from "@/lib/services/week-plan";

type WeekDayCardProps = {
  day: WeekDay<WeekPlanEntry>;
  /** "YYYY-MM-DD" */
  date: string;
  isToday: boolean;
};

/** Receptlistan för platsen, med dag och plats så att de är förvalda i receptet. */
function chooseRecipeHref(day: number, slot: MealSlot): string {
  return recipesForMeal(MEAL_SLOT_RECIPE_MEAL[slot], { day, slot });
}

/** En dag i veckan: alla sex måltider, med recept eller **Lägg till**. */
export function WeekDayCard({ day, date, isToday }: WeekDayCardProps) {
  const name = dayLabel(day.day);
  const headingId = `dag-${day.day}-rubrik`;

  return (
    <section
      id={`dag-${day.day}`}
      aria-labelledby={headingId}
      className="scroll-mt-24 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5"
    >
      <h2
        id={headingId}
        className="flex flex-wrap items-baseline gap-x-2 font-heading text-lg font-semibold"
      >
        {name}
        <span className="text-sm font-normal text-muted-foreground">
          {formatDayMonth(date)}
        </span>
        {isToday && (
          <span className="rounded-full bg-highlight px-2 py-0.5 text-xs font-semibold text-highlight-foreground">
            Idag
          </span>
        )}
      </h2>
      {/* Här kommer dagens kcal (#33). */}

      <ul className="mt-2 divide-y divide-divider">
        {day.slots.map(({ slot, entry }) => {
          const slotLabel = MEAL_SLOT_LABELS[slot];
          const place = `${name.toLowerCase()}, ${slotLabel.toLowerCase()}`;

          if (!entry) {
            return (
              <li key={slot}>
                <Link
                  href={chooseRecipeHref(day.day, slot)}
                  aria-label={`Lägg till ${place}`}
                  // Ingen hoverbakgrund: secondary som text är bara kontrollerad mot card.
                  className="group flex min-h-14 items-center justify-between gap-3 rounded-md py-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {slotLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 pr-2 text-sm font-medium text-secondary underline-offset-4 group-hover:underline">
                    <Plus aria-hidden className="size-4" />
                    Lägg till
                  </span>
                </Link>
              </li>
            );
          }

          const { recipe } = entry;
          return (
            <li key={slot} className="flex min-h-14 items-center gap-1 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {slotLabel}
                </p>
                {recipe.published ? (
                  <Link
                    href={recipePath(recipe.slug)}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {recipe.title}
                  </Link>
                ) : (
                  <p className="font-medium">{recipe.title}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  {recipe.published
                    ? `ca ${recipe.kcal} kcal`
                    : "Receptet finns inte längre – byt ut det"}
                </p>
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
