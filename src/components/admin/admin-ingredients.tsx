import { Lock } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSearch } from "@/components/admin/admin-search";
import { IngredientFormDialog } from "@/components/admin/ingredient-form-dialog";
import { ROUTES } from "@/lib/routes";
import {
  groupIngredientsByCategory,
  isUnitLocked,
} from "@/lib/rules/ingredient-list";
import {
  INGREDIENT_CATEGORY_LABELS,
  INGREDIENT_NAME_MAX,
  UNIT_LABELS,
} from "@/lib/schemas/ingredient";
import type { AdminIngredient } from "@/lib/services/ingredients";

type AdminIngredientsProps = {
  ingredients: AdminIngredient[];
  /** Nuvarande sökning, eller undefined för alla. */
  search: string | undefined;
};

/** /admin/ingredienser: sök, skapa och ändra – grupperat som inköpslistan. */
export function AdminIngredients({
  ingredients,
  search,
}: AdminIngredientsProps) {
  const groups = groupIngredientsByCategory(ingredients);

  return (
    <>
      <AdminPageHeader
        title="Ingredienser"
        description="Varje ingrediens har en fast enhet, så att inköpslistan kan räkna ihop veckan."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <AdminSearch
            action={ROUTES.adminIngredients}
            search={search}
            id="ingrediens-sok"
            label="Sök ingrediens"
            maxLength={INGREDIENT_NAME_MAX}
          />
        </div>
        <IngredientFormDialog />
      </div>

      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {search
          ? `${ingredients.length} träffar på ”${search}”`
          : `${ingredients.length} ingredienser`}
      </p>

      {groups.length > 0 ? (
        <div className="mt-4 flex flex-col gap-8">
          {groups.map(({ category, ingredients: rows }) => (
            <section key={category} aria-labelledby={`kategori-${category}`}>
              <h2
                id={`kategori-${category}`}
                className="font-heading text-lg font-semibold"
              >
                {INGREDIENT_CATEGORY_LABELS[category]}
              </h2>
              <ul className="mt-2 divide-y divide-divider rounded-xl border border-border bg-card">
                {rows.map((ingredient) => (
                  <IngredientRow key={ingredient.id} ingredient={ingredient} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-xl border border-dashed border-border-strong bg-card p-6 text-muted-foreground">
          {search
            ? "Ingen ingrediens matchar sökningen."
            : "Här finns inga ingredienser än."}
        </p>
      )}
    </>
  );
}

function IngredientRow({ ingredient }: { ingredient: AdminIngredient }) {
  const { name, unit, isStaple, recipeCount } = ingredient;

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-medium break-words">
          {name}
          {isStaple && (
            <span className="rounded-full bg-surface-3 px-2 py-0.5 text-xs font-medium text-foreground">
              Basvara
            </span>
          )}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            {isUnitLocked(recipeCount) && (
              <Lock role="img" aria-label="Låst enhet" className="size-3.5" />
            )}
            {UNIT_LABELS[unit]}
          </span>
          <span aria-hidden>·</span>
          <span>
            {recipeCount > 0 ? `i ${recipeCount} recept` : "används inte"}
          </span>
        </p>
      </div>
      <IngredientFormDialog ingredient={ingredient} />
    </li>
  );
}
