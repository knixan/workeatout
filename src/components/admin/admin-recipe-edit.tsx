import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { RecipeForm } from "@/components/admin/recipe-form";
import { RecipePortionGuide } from "@/components/admin/recipe-portion-guide";
import { RecipeStatusActions } from "@/components/admin/recipe-status-actions";
import { ROUTES, recipePath } from "@/lib/routes";
import type { MealKcalSpans } from "@/lib/rules/day-kcal";
import type { AdminRecipeDetail } from "@/lib/services/admin-recipes";
import type { IngredientOption } from "@/lib/services/ingredients";

type AdminRecipeEditProps = {
  recipe: AdminRecipeDetail;
  ingredients: IngredientOption[];
  /** Kcal-spannet per måltid bland de publicerade recepten (riktlinjen). */
  kcalSpans: MealKcalSpans;
};

const sectionClass = "rounded-xl border border-border bg-card p-4 sm:p-6";
const headingClass = "font-heading text-lg font-semibold";

/**
 * /admin/recept/<id>: publicering och formuläret. Publiceringen sparas
 * direkt – formuläret (med bilden) sparas med sin knapp.
 */
export function AdminRecipeEdit({
  recipe,
  ingredients,
  kcalSpans,
}: AdminRecipeEditProps) {
  return (
    <>
      <BackLink />
      <AdminPageHeader
        title={recipe.title}
        action={
          // Ett opublicerat recept finns inte på receptsidan (404).
          recipe.published && (
            <Link
              href={recipePath(recipe.slug)}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium text-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <ExternalLink aria-hidden className="size-4" />
              Visa på receptsidan
            </Link>
          )
        }
      />

      <div className="flex flex-col gap-6">
        <section aria-labelledby="status" className={sectionClass}>
          <h2 id="status" className={`${headingClass} mb-3`}>
            Status
          </h2>
          <RecipeStatusActions
            recipeId={recipe.id}
            title={recipe.title}
            published={recipe.published}
            inMenu={recipe.inMenu}
          />
        </section>

        <RecipePortionGuide spans={kcalSpans} />

        {/* Formulärets avsnitt (även bilden) har egna rubriker (h2). */}
        <div className={sectionClass}>
          <RecipeForm
            recipe={recipe}
            ingredients={ingredients}
            kcalSpans={kcalSpans}
          />
        </div>
      </div>
    </>
  );
}

type AdminRecipeNewProps = {
  ingredients: IngredientOption[];
  /** Kcal-spannet per måltid bland de publicerade recepten (riktlinjen). */
  kcalSpans: MealKcalSpans;
};

/** /admin/recept/nytt: riktlinjen och formuläret, med bilden. */
export function AdminRecipeNew({
  ingredients,
  kcalSpans,
}: AdminRecipeNewProps) {
  return (
    <>
      <BackLink />
      <AdminPageHeader title="Nytt recept" />
      <div className="flex flex-col gap-6">
        <RecipePortionGuide spans={kcalSpans} />
        <div className={sectionClass}>
          <RecipeForm ingredients={ingredients} kcalSpans={kcalSpans} />
        </div>
      </div>
    </>
  );
}

function BackLink() {
  return (
    <Link
      href={ROUTES.adminRecipes}
      className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <ArrowLeft aria-hidden className="size-4" />
      Alla recept
    </Link>
  );
}
