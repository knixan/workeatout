import { Sparkles } from "lucide-react";

import { EnergyNeedsGuide } from "@/components/recipes/energy-needs-guide";
import { MealFilter } from "@/components/recipes/meal-filter";
import { MemberPortionBanner } from "@/components/recipes/member-portion-banner";
import { WeekTargetBanner } from "@/components/recipes/week-target-banner";
import { RecipeCard } from "@/components/recipes/recipe-card";
import { RecipeGuide } from "@/components/recipes/recipe-guide";
import {
  RECIPE_GUIDES,
  RECIPE_USAGE_GUIDE,
} from "@/components/recipes/recipe-guides-content";
import { dayKcalSpanText, type DayKcalSpan } from "@/lib/rules/day-kcal";
import { DATA_CONTROLLER } from "@/lib/schemas/legal";
import type { WeekTarget } from "@/lib/schemas/meal-plan";
import type { Meal } from "@/lib/schemas/recipe";
import type { RecipeSummary } from "@/lib/services/recipes";

type RecipesOverviewProps = {
  recipes: RecipeSummary[];
  /** Vald måltid i filtret, eller undefined för alla. */
  meal: Meal | undefined;
  /** Platsen i veckan man väljer ett recept till, från Lägg till/Byt. */
  target?: WeekTarget;
  /** Snitt och spann i kcal för en hel dag, till guiden. Null = inget stycke. */
  daySpan: DayKcalSpan | null;
  /** Inloggad? Utloggade får rutan om att bli medlem överst. */
  signedIn: boolean;
};

/** /recept: guiden, filtret per måltid, receptkorten och fler guider (som v1). */
export function RecipesOverview({
  recipes,
  meal,
  target,
  daySpan,
  signedIn,
}: RecipesOverviewProps) {
  // Stycket om en hel dag kommer efter guidens första stycke (om kcal och portioner).
  const [firstParagraph, ...otherParagraphs] = RECIPE_USAGE_GUIDE.paragraphs;
  const usageGuide = daySpan
    ? {
        ...RECIPE_USAGE_GUIDE,
        paragraphs: [
          firstParagraph,
          dayKcalSpanText(daySpan),
          ...otherParagraphs,
        ],
      }
    : RECIPE_USAGE_GUIDE;

  return (
    <main className="flex-1">
      {/* Mörk i båda lägena, som v1:s sidhuvud. */}
      <header className="bg-nav px-4 py-10 text-center text-nav-foreground sm:px-6 lg:py-14">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Recept
        </h1>
        <p className="mt-3">Proteinrika recept med kcal, såser och mer smak</p>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Kommer man från veckan vill man välja ett recept – guiderna är i vägen. */}
        <div className="mx-auto mb-8 flex max-w-3xl flex-col gap-4">
          {!signedIn && <MemberPortionBanner />}
          {target ? (
            <WeekTargetBanner target={target} />
          ) : (
            <>
              <RecipeGuide {...usageGuide} />
              <EnergyNeedsGuide />
            </>
          )}
        </div>

        <MealFilter selected={meal} />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {recipes.length} recept
        </p>
        {/* Tills riktiga foton finns: säg att bilderna inte är foton av rätten. */}
        <p className="mx-auto mt-2 flex max-w-xl items-start justify-center gap-2 text-center text-sm font-bold text-highlight">
          <Sparkles aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            Bilderna är AI-genererade tolkningar av recepten och visar ungefär
            hur rätten kan se ut. Riktiga foton kommer längre fram.
          </span>
        </p>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm italic">
          Vill du dela med dig av foton på måltiderna? Skicka en bild till{" "}
          <a
            href={`mailto:${DATA_CONTROLLER.email}?subject=${encodeURIComponent("Foto på måltid")}`}
            className="underline underline-offset-4 hover:text-primary"
          >
            {DATA_CONTROLLER.email}
          </a>
          . Vi kan redigera bilden i Photoshop.
        </p>

        {recipes.length > 0 ? (
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => (
              <li key={recipe.id}>
                <RecipeCard recipe={recipe} target={target} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-8 text-center">Här finns inga recept än.</p>
        )}

        <div className="mx-auto mt-12 max-w-3xl space-y-4">
          {RECIPE_GUIDES.map((guide) => (
            <RecipeGuide key={guide.title} {...guide} />
          ))}
        </div>
      </div>
    </main>
  );
}
