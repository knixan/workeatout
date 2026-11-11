"use server";

import { revalidatePath } from "next/cache";

import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  SHOPPING_LIST_ERRORS,
  setItemAmountSchema,
  setItemAtHomeSchema,
  setItemPickedSchema,
} from "@/lib/schemas/shopping-list";
import * as shoppingList from "@/lib/services/shopping-list";
import { requireUser } from "@/lib/session";

// Inköpslistan (/inkopslista). Användaren är alltid den i sessionen – servicen
// hittar menyn på userId, så ett ingrediens-id från klienten kan bara ändra
// användarens egen lista.
//
// Ordning: 1) session, 2) zod, 3) service, 4) revalidatePath.
// Bockarna visar ingen notis när det går bra (det vore en notis per vara i
// affären) – listan visar ändringen direkt. Fel visas som notis.

export async function setItemPicked(input: unknown): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = setItemPickedSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const { ingredientId, picked } = parsed.data;
    const result = await shoppingList.setItemPicked(
      user.id,
      ingredientId,
      picked,
    );
    if (!result.ok) {
      return failure(SHOPPING_LIST_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidatePath(ROUTES.shoppingList);
  return success(parsed.data.picked ? "Plockad" : "Inte plockad");
}

export async function setItemAtHome(input: unknown): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = setItemAtHomeSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const { ingredientId, atHome } = parsed.data;
    const result = await shoppingList.setItemAtHome(
      user.id,
      ingredientId,
      atHome,
    );
    if (!result.ok) {
      return failure(SHOPPING_LIST_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidatePath(ROUTES.shoppingList);
  return success(parsed.data.atHome ? "Har hemma" : "Ska handlas");
}

export async function setItemAmount(input: unknown): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = setItemAmountSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const { ingredientId, amount } = parsed.data;
    const result = await shoppingList.setItemAmount(
      user.id,
      ingredientId,
      amount,
    );
    if (!result.ok) {
      return failure(SHOPPING_LIST_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidatePath(ROUTES.shoppingList);
  return success(
    parsed.data.amount === null
      ? "Mängden räknas fram ur menyn igen"
      : "Mängden är ändrad",
  );
}

export async function resetShoppingList(): Promise<ActionResult> {
  const { user } = await requireUser();

  try {
    await shoppingList.resetShoppingList(user.id);
  } catch {
    return failure();
  }

  revalidatePath(ROUTES.shoppingList);
  return success("Bockarna är nollställda");
}
