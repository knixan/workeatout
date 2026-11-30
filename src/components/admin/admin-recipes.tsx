import { ChevronRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminRecipeFilterForm } from "@/components/admin/admin-recipe-filter";
import { recipeImageSrc } from "@/components/recipes/meal-images";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES, adminRecipePath } from "@/lib/routes";
import { skipImageOptimization } from "@/lib/rules/upload";
import { MEAL_LABELS, type AdminRecipeFilter } from "@/lib/schemas/recipe";
import type { AdminRecipe } from "@/lib/services/admin-recipes";
import { cn } from "@/lib/utils";

type AdminRecipesProps = {
  recipes: AdminRecipe[];
  filter: AdminRecipeFilter;
};

/** /admin/recept: sök, filtrera och välj ett recept att ändra – eller skapa ett nytt. */
export function AdminRecipes({ recipes, filter }: AdminRecipesProps) {
  const filtered =
    filter.search !== undefined ||
    filter.meal !== undefined ||
    filter.status !== undefined;

  return (
    <>
      <AdminPageHeader
        title="Recept"
        description="Recept som finns i en veckomeny avpubliceras i stället för att raderas."
        action={
          <Link
            href={ROUTES.adminNewRecipe}
            className={cn(
              buttonVariants(),
              "h-11 shrink-0 gap-2 px-4 text-sm font-semibold hover:bg-primary-hover active:bg-primary-active",
            )}
          >
            <Plus aria-hidden />
            Nytt recept
          </Link>
        }
      />

      <AdminRecipeFilterForm filter={filter} />

      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {filtered ? `${recipes.length} träffar` : `${recipes.length} recept`}
      </p>

      {recipes.length > 0 ? (
        <ul className="mt-4 divide-y divide-divider rounded-xl border border-border bg-card">
          {recipes.map((recipe) => (
            <RecipeRow key={recipe.id} recipe={recipe} />
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border-strong bg-card p-6 text-muted-foreground">
          {filtered
            ? "Inget recept matchar filtret."
            : "Här finns inga recept än."}
        </p>
      )}
    </>
  );
}

function RecipeRow({ recipe }: { recipe: AdminRecipe }) {
  const { id, title, meal, published, imageUrl } = recipe;
  const imageSrc = recipeImageSrc({ imageUrl, meal });

  return (
    <li>
      <Link
        href={adminRecipePath(id)}
        className="flex items-center gap-3 px-4 py-3 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
      >
        <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-3">
          <Image
            src={imageSrc}
            alt=""
            fill
            unoptimized={skipImageOptimization(imageSrc)}
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium break-words">{title}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <span>{MEAL_LABELS[meal]}</span>
            <span aria-hidden>·</span>
            <span>{published ? "Publicerat" : "Inte publicerat"}</span>
            <span aria-hidden>·</span>
            <span>{imageUrl ? "Egen bild" : "Måltidens bild"}</span>
          </p>
        </div>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground"
        />
      </Link>
    </li>
  );
}
