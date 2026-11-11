"use server";

import { revalidatePath } from "next/cache";

import { addedToWeekMessage } from "@/lib/rules/week-plan";
import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  WEEK_PLAN_ERRORS,
  addToWeekSchema,
  removeWeekEntrySchema,
  startNewWeekSchema,
} from "@/lib/schemas/meal-plan";
import * as weekPlan from "@/lib/services/week-plan";
import { requireUser } from "@/lib/session";

// Veckomenyn (/vecka och Lägg i veckan på recepten). Användaren är alltid den
// i sessionen – servicen filtrerar på userId, så ett id från klienten kan inte
// nå någon annans meny.
//
// Ordning: 1) session, 2) zod, 3) service, 4) revalidatePath.

/** Menyn syns i veckan, i inköpslistan och i Lägg i veckan på recepten. */
function revalidateWeek() {
  revalidatePath(ROUTES.week);
  revalidatePath(ROUTES.shoppingList);
  revalidatePath(ROUTES.recipes, "layout");
}

export async function addRecipeToWeek(input: unknown): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = addToWeekSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await weekPlan.addRecipeToWeek(user.id, parsed.data);
    if (!result.ok) {
      return failure(WEEK_PLAN_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateWeek();
  return success(addedToWeekMessage(parsed.data.days, parsed.data.slot));
}

export async function removeWeekEntry(input: unknown): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = removeWeekEntrySchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await weekPlan.removeWeekEntry(user.id, parsed.data.entryId);
    if (!result.ok) {
      return failure(WEEK_PLAN_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateWeek();
  return success("Borttaget ur veckan");
}

export async function startNewWeek(input: unknown): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = startNewWeekSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    await weekPlan.startNewWeek(user.id, parsed.data);
  } catch {
    return failure();
  }

  revalidateWeek();
  return success(
    parsed.data.keepMenu
      ? "Ny vecka! Recepten ligger kvar och inköpslistan är nollställd."
      : "Ny vecka! Menyn är tom.",
  );
}
