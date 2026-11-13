import { BookOpen } from "lucide-react";

import { BetaNotice } from "@/components/recipes/beta-notice";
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
      {/* Ikon och rubrik, som Min vecka, Inköpslista och Träningsprogram. */}
      <header className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pt-8 sm:px-6 lg:pt-10">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <BookOpen aria-hidden className="size-9 shrink-0 text-primary" />
          Recept
        </h1>
        <p className="text-muted-foreground">
          Proteinrika recept med kcal, såser och mer smak
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Kommer man från veckan vill man välja ett recept – guiderna är i vägen. */}
        <div className="mb-8 flex flex-col gap-4">
          {!signedIn && <MemberPortionBanner />}
          {target ? (
            <WeekTargetBanner target={target} />
          ) : (
            <>
              <BetaNotice />
              <div className="grid items-start gap-4 md:grid-cols-2">
                <RecipeGuide {...usageGuide} />
                <EnergyNeedsGuide />
              </div>
            </>
          )}
        </div>

        <MealFilter selected={meal} />

        <p className="mt-4 text-sm text-muted-foreground">
          {recipes.length} recept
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

        <div className="mt-12 grid items-start gap-4 md:grid-cols-2">
          {RECIPE_GUIDES.map((guide) => (
            <RecipeGuide key={guide.title} {...guide} />
          ))}
        </div>
      </div>
    </main>
  );
}
