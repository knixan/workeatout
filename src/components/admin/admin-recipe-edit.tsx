import { ArrowLeft, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { RecipeForm } from "@/components/admin/recipe-form";
import { RecipeImageUpload } from "@/components/admin/recipe-image-upload";
import { RecipeStatusActions } from "@/components/admin/recipe-status-actions";
import { recipeImageSrc } from "@/components/recipes/meal-images";
import { ROUTES, recipePath } from "@/lib/routes";
import { RECIPE_IMAGE_HINT } from "@/lib/schemas/upload";
import type { AdminRecipeDetail } from "@/lib/services/admin-recipes";
import type { IngredientOption } from "@/lib/services/ingredients";

type AdminRecipeEditProps = {
  recipe: AdminRecipeDetail;
  ingredients: IngredientOption[];
};

const sectionClass = "rounded-xl border border-border bg-card p-4 sm:p-6";
const headingClass = "font-heading text-lg font-semibold";

/**
 * /admin/recept/<id>: bild, publicering och formuläret. Bilden och
 * publiceringen sparas direkt, var för sig – formuläret sparas med sin knapp.
 */
export function AdminRecipeEdit({ recipe, ingredients }: AdminRecipeEditProps) {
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
        <div className="grid gap-6 md:grid-cols-2">
          <section aria-labelledby="bild" className={sectionClass}>
            <h2 id="bild" className={headingClass}>
              Bild
            </h2>
            <p className="text-sm text-muted-foreground">
              {RECIPE_IMAGE_HINT}. Utan egen bild visas måltidens bild.
            </p>
            <div className="relative mt-3 aspect-video overflow-hidden rounded-lg bg-surface-3">
              <Image
                src={recipeImageSrc(recipe)}
                alt=""
                fill
                sizes="(min-width: 768px) 400px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="mt-3">
              <RecipeImageUpload
                recipeId={recipe.id}
                recipeTitle={recipe.title}
                hasImage={recipe.imageUrl !== null}
              />
            </div>
          </section>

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
        </div>

        {/* Formulärets avsnitt har egna rubriker (h2). */}
        <div className={sectionClass}>
          <RecipeForm recipe={recipe} ingredients={ingredients} />
        </div>
      </div>
    </>
  );
}

type AdminRecipeNewProps = {
  ingredients: IngredientOption[];
};

/** /admin/recept/nytt: formuläret. Bilden läggs till när receptet är skapat. */
export function AdminRecipeNew({ ingredients }: AdminRecipeNewProps) {
  return (
    <>
      <BackLink />
      <AdminPageHeader
        title="Nytt recept"
        description="Bilden lägger du till när receptet är skapat."
      />
      <div className={sectionClass}>
        <RecipeForm ingredients={ingredients} />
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
