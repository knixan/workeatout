// Inköpslistan: validering av användarens val per rad (plockad, har hemma,
// egen mängd). Listan själv räknas fram – se src/lib/rules/shopping-list.ts.
import { z } from "zod";

import { amountSchema } from "@/lib/schemas/ingredient";

const ingredientId = z.string().min(1, "Varan finns inte i listan");

/** Bocka av eller ångra en rad. */
export const setItemPickedSchema = z.object({
  ingredientId,
  picked: z.boolean("Välj om varan är plockad"),
});

/** Har hemma: raden räknas som klar utan att handlas. */
export const setItemAtHomeSchema = z.object({
  ingredientId,
  atHome: z.boolean("Välj om du har varan hemma"),
});

/**
 * Egen mängd i ingrediensens enhet ("1,5" eller 2). Null eller ett tomt fält =
 * tillbaka till den beräknade mängden. Samma gränser som i recepten.
 */
export const setItemAmountSchema = z.object({
  ingredientId,
  amount: z.preprocess(
    (value) =>
      value === undefined || (typeof value === "string" && value.trim() === "")
        ? null
        : value,
    amountSchema.nullable(),
  ),
});

/** Fel som användaren kan åtgärda. */
export const SHOPPING_LIST_ERRORS = {
  notInList: "Varan finns inte längre i listan. Ladda om sidan.",
  noAmount: "Varan är efter smak och har ingen mängd",
} as const;

export type ShoppingListError = keyof typeof SHOPPING_LIST_ERRORS;
