import type { Metadata } from "next";

import { AdminIngredients } from "@/components/admin/admin-ingredients";
import { ingredientSearchSchema } from "@/lib/schemas/ingredient";
import { listIngredients } from "@/lib/services/ingredients";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Ingredienser – Admin – Workeatout",
};

export default async function AdminIngredientsPage({
  searchParams,
}: PageProps<"/admin/ingredienser">) {
  // Det riktiga skyddet – i varje adminsida, inte bara i layouten.
  await requireAdmin();

  // ?sok= från sökfältet. Tomt eller ogiltigt = alla ingredienser.
  const { sok } = await searchParams;
  const search = ingredientSearchSchema.parse(sok);

  const ingredients = await listIngredients(search);

  return <AdminIngredients ingredients={ingredients} search={search} />;
}
