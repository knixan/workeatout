import { CalendarDays, ShoppingCart } from "lucide-react";
import Link from "next/link";

import { ShoppingListBoard } from "@/components/shopping-list/shopping-list-board";
import { ROUTES } from "@/lib/routes";
import type { ShoppingList } from "@/lib/rules/shopping-list";

type ShoppingListOverviewProps = {
  list: ShoppingList;
};

/** Text om recept i menyn som inte finns längre och därför inte är med. */
function unavailableText(count: number): string {
  return count === 1
    ? "Ett recept i menyn finns inte längre och är inte med i listan. Byt ut det i veckan."
    : `${count} recept i menyn finns inte längre och är inte med i listan. Byt ut dem i veckan.`;
}

/**
 * /inkopslista: en rad per vara för hela menyn, grupperad per avdelning.
 * Används i affären – i telefonen, ofta med en hand.
 */
export function ShoppingListOverview({ list }: ShoppingListOverviewProps) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
        <ShoppingCart aria-hidden className="size-9 shrink-0 text-primary" />
        Inköpslista
      </h1>

      {list.unavailableRecipeCount > 0 && (
        <p className="rounded-lg border border-border-strong bg-card p-3 text-sm text-muted-foreground">
          {unavailableText(list.unavailableRecipeCount)}
        </p>
      )}

      {list.items.length === 0 ? (
        <div className="flex flex-col items-start gap-4">
          <p className="text-muted-foreground">
            Listan är tom. Lägg recept i veckan, så räknas allt du behöver
            handla ihop här.
          </p>
          <Link
            href={ROUTES.week}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <CalendarDays aria-hidden className="size-4" />
            Till min vecka
          </Link>
        </div>
      ) : (
        <ShoppingListBoard items={list.items} />
      )}
    </main>
  );
}
