import type { Metadata } from "next";

import { AdminIngredients } from "@/components/admin/admin-ingredients";
import {
  ingredientSearchSchema,
  portionRoleFilterSchema,
} from "@/lib/schemas/ingredient";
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

  // ?sok= från sökfältet och ?roll= från filtret. Tomt eller ogiltigt = alla.
  const { sok, roll } = await searchParams;
  const search = ingredientSearchSchema.parse(sok);
  const portionRole = portionRoleFilterSchema.parse(roll);

  const ingredients = await listIngredients(search, portionRole);

  return (
    <AdminIngredients
      ingredients={ingredients}
      search={search}
      portionRole={portionRole}
    />
  );
}
