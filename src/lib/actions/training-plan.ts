"use server";

import { revalidatePath } from "next/cache";

import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import { dayLabel } from "@/lib/schemas/meal-plan";
import {
  TRAINING_PLAN_ERRORS,
  addTrainingExerciseSchema,
  applyTrainingProgramSchema,
  removeTrainingExerciseSchema,
  setTrainingDayCountSchema,
  updateTrainingExerciseSchema,
} from "@/lib/schemas/training-plan";
import * as trainingPlan from "@/lib/services/training-plan";
import { requireUser } from "@/lib/session";

// Träningsschemat (Min vecka, fliken Träning, och Lägg i min vecka på
// /traning). Användaren är alltid den i sessionen. Servicen filtrerar på
// userId, så ett id från klienten kan inte nå någon annans schema.
//
// Ordning: 1) session, 2) zod, 3) service, 4) revalidatePath.

/** Schemat syns på Min vecka och i Lägg i min vecka på träningssidan. */
function revalidateTrainingPlan() {
  revalidatePath(ROUTES.week);
  revalidatePath(ROUTES.training);
}

export async function addTrainingExercise(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = addTrainingExerciseSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { day, exercise } = parsed.data;
  try {
    const result = await trainingPlan.addTrainingExercise(
      user.id,
      day,
      exercise,
    );
    if (!result.ok) {
      return failure(TRAINING_PLAN_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateTrainingPlan();
  return success(
    `${exercise.name} är tillagt på ${dayLabel(day).toLowerCase()}`,
  );
}

export async function updateTrainingExercise(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = updateTrainingExerciseSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { entryId, day, exercise } = parsed.data;
  try {
    const result = await trainingPlan.updateTrainingExercise(
      user.id,
      entryId,
      day,
      exercise,
    );
    if (!result.ok) {
      return failure(TRAINING_PLAN_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateTrainingPlan();
  return success(`${exercise.name} är ändrat`);
}

export async function removeTrainingExercise(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = removeTrainingExerciseSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await trainingPlan.removeTrainingExercise(
      user.id,
      parsed.data.entryId,
    );
    if (!result.ok) {
      return failure(TRAINING_PLAN_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateTrainingPlan();
  return success("Borttaget ur schemat");
}

export async function setTrainingDayCount(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = setTrainingDayCountSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    await trainingPlan.setTrainingDayCount(user.id, parsed.data.dayCount);
  } catch {
    return failure();
  }

  revalidateTrainingPlan();
  const { dayCount } = parsed.data;
  return success(
    dayCount === 1 ? "Schemat har 1 dag" : `Schemat har ${dayCount} dagar`,
  );
}

export async function clearTrainingPlan(): Promise<ActionResult> {
  const { user } = await requireUser();

  try {
    await trainingPlan.clearTrainingPlan(user.id);
  } catch {
    return failure();
  }

  revalidateTrainingPlan();
  return success("Klart! Schemat är tomt.");
}

export async function applyTrainingProgram(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = applyTrainingProgramSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await trainingPlan.applyTrainingProgram(
      user.id,
      parsed.data.programId,
    );
    if (!result.ok) {
      return failure(TRAINING_PLAN_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateTrainingPlan();
  return success("Programmet ligger nu i din vecka");
}
