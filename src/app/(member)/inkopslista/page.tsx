import type { Metadata } from "next";

import { ShoppingListOverview } from "@/components/shopping-list/shopping-list-overview";
import { getShoppingList } from "@/lib/services/shopping-list";
import { ROUTES } from "@/lib/routes";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Inköpslista – Workeatout",
};

export default async function ShoppingListPage() {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser(ROUTES.shoppingList);

  // Räknas fram ur menyn – listan lagras inte, och läsningen skapar ingenting.
  const list = await getShoppingList(user.id);

  return <ShoppingListOverview list={list} />;
}
