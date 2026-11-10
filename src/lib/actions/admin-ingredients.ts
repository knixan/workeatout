"use server";

import { revalidatePath } from "next/cache";

import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  INGREDIENT_ERRORS,
  ingredientSchema,
  updateIngredientSchema,
} from "@/lib/schemas/ingredient";
import * as ingredients from "@/lib/services/ingredients";
import { requireAdmin } from "@/lib/session";

// Ingredienser i admin (/admin/ingredienser). Varje action kräver admin –
// inte bara sidan (admin-guard.test.ts kontrollerar det).
//
// Ordning: 1) admin, 2) zod, 3) service, 4) revalidatePath.

function toResult(
  result: ingredients.IngredientWriteResult,
  message: string,
): ActionResult {
  if (!result.ok) {
    return failure(INGREDIENT_ERRORS[result.error]);
  }
  revalidatePath(ROUTES.adminIngredients);
  return success(message);
}

export async function createIngredient(input: unknown): Promise<ActionResult> {
  await requireAdmin();

  const parsed = ingredientSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await ingredients.createIngredient(parsed.data);
    return toResult(result, "Ingrediensen är skapad");
  } catch {
    return failure();
  }
}

export async function updateIngredient(input: unknown): Promise<ActionResult> {
  await requireAdmin();

  const parsed = updateIngredientSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { id, ...data } = parsed.data;
  try {
    const result = await ingredients.updateIngredient(id, data);
    return toResult(result, "Ingrediensen är sparad");
  } catch {
    return failure();
  }
}
