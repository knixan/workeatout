import Image from "next/image";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { RecipeImageUpload } from "@/components/admin/recipe-image-upload";
import { recipeImageSrc } from "@/components/recipes/meal-images";
import { RECIPE_IMAGE_HINT } from "@/lib/schemas/upload";
import { MEAL_LABELS } from "@/lib/schemas/recipe";
import type { AdminRecipe } from "@/lib/services/admin-recipes";

type AdminRecipesProps = {
  recipes: AdminRecipe[];
};

/**
 * /admin/recept: alla recept med bild. Sök, filter och formuläret för att
 * skapa och ändra recept kommer i #26.
 */
export function AdminRecipes({ recipes }: AdminRecipesProps) {
  return (
    <>
      <AdminPageHeader
        title="Recept"
        description={`Receptbilder: ${RECIPE_IMAGE_HINT}. Utan egen bild visas måltidens bild.`}
      />

      <p className="text-sm text-muted-foreground">{recipes.length} recept</p>

      {recipes.length > 0 ? (
        <ul className="mt-4 divide-y divide-divider rounded-xl border border-border bg-card">
          {recipes.map((recipe) => (
            <RecipeRow key={recipe.id} recipe={recipe} />
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border-strong bg-card p-6 text-muted-foreground">
          Här finns inga recept än.
        </p>
      )}
    </>
  );
}

function RecipeRow({ recipe }: { recipe: AdminRecipe }) {
  const { id, title, meal, published, imageUrl } = recipe;

  return (
    <li className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-3">
          <Image
            src={recipeImageSrc({ imageUrl, meal })}
            alt=""
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="font-medium break-words">{title}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <span>{MEAL_LABELS[meal]}</span>
            <span aria-hidden>·</span>
            <span>{published ? "Publicerat" : "Inte publicerat"}</span>
            <span aria-hidden>·</span>
            <span>{imageUrl ? "Egen bild" : "Måltidens bild"}</span>
          </p>
        </div>
      </div>
      <RecipeImageUpload
        recipeId={id}
        recipeTitle={title}
        hasImage={imageUrl !== null}
      />
    </li>
  );
}
