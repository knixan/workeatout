import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminRecipeEdit } from "@/components/admin/admin-recipe-edit";
import { getAdminRecipe } from "@/lib/services/admin-recipes";
import { listIngredientOptions } from "@/lib/services/ingredients";
import { getMealKcalSpans } from "@/lib/services/recipes";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Ändra recept – Admin – Workeatout",
};

export default async function AdminRecipePage({
  params,
}: PageProps<"/admin/recept/[id]">) {
  // Det riktiga skyddet – i varje adminsida, inte bara i layouten.
  await requireAdmin();

  const { id } = await params;
  const [recipe, ingredients, kcalSpans] = await Promise.all([
    getAdminRecipe(id),
    listIngredientOptions(),
    getMealKcalSpans(id),
  ]);
  if (!recipe) {
    notFound();
  }

  return (
    <AdminRecipeEdit
      recipe={recipe}
      ingredients={ingredients}
      kcalSpans={kcalSpans}
    />
  );
}
