"use server";

import { revalidatePath } from "next/cache";

import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  PORTION_LEVEL_LABELS,
  setPortionLevelSchema,
} from "@/lib/schemas/portion";
import * as portion from "@/lib/services/portion";
import { requireUser } from "@/lib/session";

// Portionsnivån (#69) på Mitt konto. Användaren är alltid den i sessionen.
//
// Ordning: 1) session, 2) zod, 3) service, 4) revalidatePath.

export async function setPortionLevel(input: unknown): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = setPortionLevelSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    await portion.setPortionLevel(user.id, parsed.data.portionLevel);
  } catch {
    return failure();
  }

  // Mängder och kcal ändras i recepten, veckan och inköpslistan.
  revalidatePath(ROUTES.account);
  revalidatePath(ROUTES.week);
  revalidatePath(ROUTES.shoppingList);
  revalidatePath(ROUTES.recipes, "layout");
  return success(`Sparat: ${PORTION_LEVEL_LABELS[parsed.data.portionLevel]}`);
}
