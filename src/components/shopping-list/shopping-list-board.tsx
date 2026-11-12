"use client";

import { startTransition, useOptimistic, useState } from "react";

import { ResetShoppingListButton } from "@/components/shopping-list/reset-shopping-list-button";
import { ShoppingItemDialog } from "@/components/shopping-list/shopping-item-dialog";
import { ShoppingItemRow } from "@/components/shopping-list/shopping-item-row";
import {
  resetShoppingList,
  setItemAmount,
  setItemAtHome,
  setItemPicked,
} from "@/lib/actions/shopping-list";
import { notifyError, notifyResult } from "@/lib/notify";
import {
  arrangeShoppingList,
  remainingLabel,
  shownAmount,
  type ShoppingItem,
} from "@/lib/rules/shopping-list";
import type { ActionResult } from "@/lib/schemas/action-result";
import { INGREDIENT_CATEGORY_LABELS } from "@/lib/schemas/ingredient";

type ItemPatch = Partial<
  Pick<ShoppingItem, "picked" | "atHome" | "customAmount">
>;

type OptimisticChange =
  { type: "patch"; ingredientId: string; patch: ItemPatch } | { type: "reset" };

/** Listan som den ser ut innan servern har svarat. */
function applyChange(
  items: ShoppingItem[],
  change: OptimisticChange,
): ShoppingItem[] {
  if (change.type === "reset") {
    return items.map((item) => ({
      ...item,
      picked: false,
      atHome: false,
      doneAmount: null,
    }));
  }
  return items.map((item) => {
    if (item.ingredientId !== change.ingredientId) {
      return item;
    }
    const next = { ...item, ...change.patch };
    // Bockas raden av sparar servern mängden som visas – samma här.
    const markedDone =
      change.patch.picked === true || change.patch.atHome === true;
    return markedDone ? { ...next, doneAmount: shownAmount(next) } : next;
  });
}

type ShoppingListBoardProps = {
  /** Raderna från servern, sorterade per kategori och namn. */
  items: ShoppingItem[];
};

/**
 * Listan i affären. Bockarna svarar direkt (useOptimistic) och sparas i
 * bakgrunden. Går det inte att spara visas ett fel och raden går tillbaka.
 * Det som är plockat eller finns hemma flyttas sist.
 */
export function ShoppingListBoard({ items }: ShoppingListBoardProps) {
  const [optimisticItems, addChange] = useOptimistic(items, applyChange);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { groups, done, remaining, total } =
    arrangeShoppingList(optimisticItems);
  const selected =
    optimisticItems.find((item) => item.ingredientId === selectedId) ?? null;

  /**
   * Visar ändringen direkt och sparar den. Bockarna visar bara fel – en
   * notis per vara i affären vore för mycket.
   */
  function update(
    ingredientId: string,
    patch: ItemPatch,
    save: () => Promise<ActionResult>,
    { notifySuccess = false } = {},
  ) {
    startTransition(async () => {
      addChange({ type: "patch", ingredientId, patch });
      const result = await save();
      if (notifySuccess) {
        notifyResult(result);
      } else if (!result.ok) {
        notifyError(result.error);
      }
    });
  }

  function reset() {
    startTransition(async () => {
      addChange({ type: "reset" });
      notifyResult(await resetShoppingList());
    });
  }

  function renderRow(item: ShoppingItem) {
    const { ingredientId } = item;
    return (
      <ShoppingItemRow
        key={ingredientId}
        item={item}
        onPickedChange={(picked) =>
          update(ingredientId, { picked }, () =>
            setItemPicked({ ingredientId, picked }),
          )
        }
        onOpen={() => {
          setSelectedId(ingredientId);
          setDialogOpen(true);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        {/* Läses upp när det ändras, men utan att avbryta. */}
        <p
          aria-live="polite"
          className="font-heading text-lg font-semibold tabular-nums"
        >
          {remainingLabel(remaining, total)}
        </p>
        {done.length > 0 && <ResetShoppingListButton onConfirm={reset} />}
      </div>

      {groups.map((group) => {
        const headingId = `kategori-${group.category}`;
        return (
          <section
            key={group.category}
            aria-labelledby={headingId}
            className="rounded-2xl bg-card px-2 py-3 text-card-foreground shadow-md"
          >
            <h2
              id={headingId}
              className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
            >
              {INGREDIENT_CATEGORY_LABELS[group.category]}
            </h2>
            <ul className="mt-1 divide-y divide-divider">
              {group.items.map(renderRow)}
            </ul>
          </section>
        );
      })}

      {done.length > 0 && (
        <section
          aria-labelledby="klart-rubrik"
          className="rounded-2xl border border-border-strong px-2 py-3"
        >
          <h2
            id="klart-rubrik"
            className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            Plockat och hemma ({done.length})
          </h2>
          <ul className="mt-1 divide-y divide-divider">
            {done.map(renderRow)}
          </ul>
        </section>
      )}

      <ShoppingItemDialog
        item={selected}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAtHomeChange={(atHome) => {
          if (!selected) return;
          const { ingredientId } = selected;
          update(ingredientId, { atHome }, () =>
            setItemAtHome({ ingredientId, atHome }),
          );
        }}
        onAmountChange={(amount) => {
          if (!selected) return;
          const { ingredientId } = selected;
          update(
            ingredientId,
            { customAmount: amount },
            () => setItemAmount({ ingredientId, amount }),
            { notifySuccess: true },
          );
        }}
      />
    </div>
  );
}
