import type { Metadata } from "next";

import { AdminRecipes } from "@/components/admin/admin-recipes";
import { listAdminRecipes } from "@/lib/services/admin-recipes";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Recept – Admin – Workeatout",
};

export default async function AdminRecipesPage() {
  // Det riktiga skyddet – i varje adminsida, inte bara i layouten.
  await requireAdmin();

  const recipes = await listAdminRecipes();

  return <AdminRecipes recipes={recipes} />;
}
