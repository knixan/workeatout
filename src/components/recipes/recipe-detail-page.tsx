import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import type { AddToWeekContext } from "@/components/recipes/add-to-week-button";
import { RecipeDetails } from "@/components/recipes/recipe-details";
import { recipesForMeal } from "@/lib/routes";
import type { PortionLevel } from "@/lib/schemas/portion";
import { MEAL_LABELS } from "@/lib/schemas/recipe";
import type { RecipeDetail } from "@/lib/services/recipes";

type RecipeDetailPageProps = {
  recipe: RecipeDetail;
  addToWeek: AddToWeekContext | null;
  portionLevel: PortionLevel;
};

/**
 * /recept/<slug> som egen sida – när någon öppnar en delad länk eller laddar
 * om sidan. Från listan öppnas samma innehåll i RecipeDialog i stället.
 */
export function RecipeDetailPage({
  recipe,
  addToWeek,
  portionLevel,
}: RecipeDetailPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <Link
        href={recipesForMeal(recipe.meal)}
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Fler recept: {MEAL_LABELS[recipe.meal]}
      </Link>
      <article className="mt-2 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-6">
        <h1 className="mb-4 font-heading text-2xl leading-snug font-semibold sm:text-3xl">
          {recipe.title}
        </h1>
        <RecipeDetails
          recipe={recipe}
          addToWeek={addToWeek}
          portionLevel={portionLevel}
          headingLevel="h2"
        />
      </article>
    </main>
  );
}
