"use client";

import { ChevronRight } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  isItemAtHome,
  isItemDone,
  isItemPicked,
  itemAmountLabel,
  missingAmountLabel,
  type ShoppingItem,
} from "@/lib/rules/shopping-list";
import { cn } from "@/lib/utils";

type ShoppingItemRowProps = {
  item: ShoppingItem;
  onPickedChange: (picked: boolean) => void;
  /** Öppnar raden: vilka recept den kommer från, har hemma och mängd. */
  onOpen: () => void;
};

/**
 * En vara i listan. Bocken till vänster (stor tryckyta, går att nå med
 * tummen) – resten av raden öppnar detaljerna.
 */
export function ShoppingItemRow({
  item,
  onPickedChange,
  onOpen,
}: ShoppingItemRowProps) {
  const amount = itemAmountLabel(item);
  const done = isItemDone(item);
  // Bockad men mängden har ökat sedan dess: raden är en vara att handla igen.
  const missing = missingAmountLabel(item);

  return (
    <li className="flex min-h-14 items-stretch">
      {/* Hela rutan är tryckyta – etiketten skickar trycket till bocken. */}
      <label className="flex w-14 shrink-0 cursor-pointer items-center justify-center">
        <Checkbox
          checked={isItemPicked(item)}
          onCheckedChange={(checked) => onPickedChange(checked)}
          aria-label={`Plockad: ${item.name}`}
          className="size-6 rounded-md"
        />
      </label>
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md py-2 pr-1 text-left transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block text-base font-medium first-letter:uppercase",
              done && "text-muted-foreground line-through",
            )}
          >
            {item.name}
          </span>
          {isItemAtHome(item) && (
            <span className="block text-sm text-muted-foreground">
              Har hemma
            </span>
          )}
          {missing && (
            <span className="block text-sm font-medium text-secondary">
              Mängden har ökat: {missing}
            </span>
          )}
        </span>
        <span
          className={cn(
            "shrink-0 text-right text-sm tabular-nums",
            done ? "text-muted-foreground" : "font-medium",
          )}
        >
          {amount}
          {item.customAmount !== null && (
            <span className="sr-only"> (egen mängd)</span>
          )}
        </span>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground"
        />
      </button>
    </li>
  );
}
