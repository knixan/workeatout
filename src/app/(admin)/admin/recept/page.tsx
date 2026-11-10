import type { Metadata } from "next";

import { AdminRecipes } from "@/components/admin/admin-recipes";
import { adminRecipeFilterSchema } from "@/lib/schemas/recipe";
import { listAdminRecipes } from "@/lib/services/admin-recipes";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Recept – Admin – Workeatout",
};

export default async function AdminRecipesPage({
  searchParams,
}: PageProps<"/admin/recept">) {
  // Det riktiga skyddet – i varje adminsida, inte bara i layouten.
  await requireAdmin();

  // ?sok=, ?maltid= och ?status= från filtret. Ogiltigt = inget filter.
  const { sok, maltid, status } = await searchParams;
  const filter = adminRecipeFilterSchema.parse({
    search: sok,
    meal: maltid,
    status,
  });

  const recipes = await listAdminRecipes(filter);

  return <AdminRecipes recipes={recipes} filter={filter} />;
}
