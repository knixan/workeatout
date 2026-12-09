import { BookOpen } from "lucide-react";

import { BetaNotice } from "@/components/recipes/beta-notice";
import { EnergyNeedsGuide } from "@/components/recipes/energy-needs-guide";
import { MealFilter } from "@/components/recipes/meal-filter";
import { MemberPortionBanner } from "@/components/recipes/member-portion-banner";
import { WeekTargetBanner } from "@/components/recipes/week-target-banner";
import { RecipeGuide } from "@/components/recipes/recipe-guide";
import { RecipeSearchList } from "@/components/recipes/recipe-search-list";
import {
  RECIPE_GUIDES,
  RECIPE_USAGE_GUIDE,
} from "@/components/recipes/recipe-guides-content";
import { dayKcalSpanText, type DayKcalSpan } from "@/lib/rules/day-kcal";
import type { WeekTarget } from "@/lib/schemas/meal-plan";
import type { Meal } from "@/lib/schemas/recipe";
import type { RecipeListItem } from "@/lib/services/recipes";
import { cn } from "@/lib/utils";

type RecipesOverviewProps = {
  recipes: RecipeListItem[];
  /** Vald måltid i filtret, eller undefined för alla. */
  meal: Meal | undefined;
  /** Platsen i veckan man väljer ett recept till, från Lägg till/Byt. */
  target?: WeekTarget;
  /** Snitt och spann i kcal för en hel dag, till guiden. Null = inget stycke. */
  daySpan: DayKcalSpan | null;
  /** Inloggad? Utloggade får rutan om att bli medlem överst. */
  signedIn: boolean;
};

/** /recept: guiden, filtret per måltid, sökrutan, receptkorten och fler guider (som v1). */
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
      <header className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pt-4 sm:px-6 sm:pt-8 lg:pt-10">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <BookOpen aria-hidden className="size-9 shrink-0 text-primary" />
          Recept
        </h1>
        <p className="hidden text-muted-foreground sm:block">
          Proteinrika recept med kcal, såser och mer smak
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-3 pb-6 sm:px-6 sm:py-8 lg:py-10">
        {/* Kommer man från veckan vill man välja ett recept – guiderna är i vägen. */}
        <div
          className={cn(
            "mb-3 flex flex-col gap-3 sm:mb-8 sm:gap-4",
            signedIn && !target && "max-sm:hidden",
          )}
        >
          {!signedIn && <MemberPortionBanner />}
          {target ? (
            <WeekTargetBanner target={target} />
          ) : (
            <div className="hidden flex-col gap-4 sm:flex">
              <BetaNotice />
              <div className="grid items-start gap-4 md:grid-cols-2">
                <RecipeGuide {...usageGuide} />
                <EnergyNeedsGuide />
              </div>
            </div>
          )}
        </div>

        <RecipeSearchList
          recipes={recipes}
          target={target}
          filters={<MealFilter selected={meal} />}
          mobileHelp={
            !target && (
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 has-[details[open]]:grid-cols-1">
                <BetaNotice headingId="beta-rubrik-mobil" />
                <RecipeGuide title="Receptguide" paragraphs={[]} compact>
                  <RecipeGuide {...usageGuide} compact />
                  <EnergyNeedsGuide compact />
                </RecipeGuide>
              </div>
            )
          }
        />

        <div className="mt-6 grid items-start gap-4 sm:mt-12 md:grid-cols-2">
          {RECIPE_GUIDES.map((guide) => (
            <RecipeGuide key={guide.title} {...guide} />
          ))}
        </div>
      </div>
    </main>
  );
}
