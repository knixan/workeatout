import type { Metadata } from "next";

import { AdminRecipeNew } from "@/components/admin/admin-recipe-edit";
import { listIngredientOptions } from "@/lib/services/ingredients";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Nytt recept – Admin – Workeatout",
};

export default async function AdminNewRecipePage() {
  // Det riktiga skyddet – i varje adminsida, inte bara i layouten.
  await requireAdmin();

  const ingredients = await listIngredientOptions();

  return <AdminRecipeNew ingredients={ingredients} />;
}
