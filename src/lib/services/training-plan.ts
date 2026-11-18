import "server-only";
import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { programToTrainingPlan } from "@/lib/rules/training-plan";
import {
  EXERCISES_PER_DAY_MAX,
  type TrainingExerciseValues,
  type TrainingPlanError,
} from "@/lib/schemas/training-plan";
import { TRAINING_PROGRAMS } from "@/lib/schemas/training-programs";

// Träningsschemat (#73): ett per användare, ingen historik, som veckomenyn.
// Varje funktion tar userId (från sessionen) och filtrerar på det i själva
// frågan, så ett id från klienten (ett moment) kan aldrig nå någon annans
// schema. Schemat visas bara för användaren och loggas inte.

/** Ett moment i schemat, som Min vecka visar det. */
export type TrainingPlanEntry = TrainingExerciseValues & {
  id: string;
  day: number;
  position: number;
};

export type TrainingPlanView = {
  /** Antal dagar i schemat, 1–7. */
  dayCount: number;
  /** Rubriker från ett färdigt program, index 0 = Dag 1. */
  dayTitles: string[];
  exercises: TrainingPlanEntry[];
};

export type TrainingPlanResult =
  { ok: true } | { ok: false; error: TrainingPlanError };

const ENTRY_SELECT = {
  id: true,
  day: true,
  position: true,
  name: true,
  exerciseId: true,
  note: true,
  kind: true,
  sets: true,
  reps: true,
  repsMax: true,
  durationSeconds: true,
  durationMaxSeconds: true,
  distanceMeters: true,
  perSide: true,
} satisfies Prisma.TrainingPlanExerciseSelect;

/**
 * Användarens schema, eller null om hen inte lagt till något än. En läsning
 * skapar aldrig schemat. `cache`: flera komponenter frågar bara en gång.
 */
export const getTrainingPlan = cache(
  async (userId: string): Promise<TrainingPlanView | null> => {
    return prisma.trainingPlan.findUnique({
      where: { userId },
      select: {
        dayCount: true,
        dayTitles: true,
        exercises: {
          select: ENTRY_SELECT,
          orderBy: [{ day: "asc" }, { position: "asc" }, { createdAt: "asc" }],
        },
      },
    });
  },
);

/** Antal moment i schemat, för att fråga innan ett program ersätter dem. */
export async function countTrainingExercises(userId: string): Promise<number> {
  return prisma.trainingPlanExercise.count({ where: { plan: { userId } } });
}

/** Nästa lediga plats sist på dagen, eller dayFull. */
async function nextPosition(
  tx: Prisma.TransactionClient,
  planId: string,
  day: number,
): Promise<number | null> {
  const { _count, _max } = await tx.trainingPlanExercise.aggregate({
    where: { planId, day },
    _count: { _all: true },
    _max: { position: true },
  });
  if (_count._all >= EXERCISES_PER_DAY_MAX) {
    return null;
  }
  return (_max.position ?? -1) + 1;
}

/**
 * **Lägg till moment** sist på dagen. Schemat skapas första gången, med
 * standardantalet dagar.
 */
export async function addTrainingExercise(
  userId: string,
  day: number,
  values: TrainingExerciseValues,
): Promise<TrainingPlanResult> {
  return prisma.$transaction(async (tx) => {
    // Schemat hittas på userId, så det kan inte vara någon annans.
    const plan = await tx.trainingPlan.upsert({
      where: { userId },
      create: { userId },
      update: {},
      select: { id: true, dayCount: true },
    });
    if (day > plan.dayCount) {
      return { ok: false, error: "dayOutsidePlan" } as const;
    }
    const position = await nextPosition(tx, plan.id, day);
    if (position === null) {
      return { ok: false, error: "dayFull" } as const;
    }
    await tx.trainingPlanExercise.create({
      data: { ...values, planId: plan.id, day, position },
    });
    return { ok: true } as const;
  });
}

/**
 * Ändrar ett moment. Byts dagen hamnar det sist på den nya dagen. Ägarskapet
 * ligger i frågan: ett moment i någon annans schema hittas inte, och svaret
 * blir detsamma som för ett som inte finns.
 */
export async function updateTrainingExercise(
  userId: string,
  entryId: string,
  day: number,
  values: TrainingExerciseValues,
): Promise<TrainingPlanResult> {
  return prisma.$transaction(async (tx) => {
    const entry = await tx.trainingPlanExercise.findFirst({
      where: { id: entryId, plan: { userId } },
      select: { day: true, planId: true, plan: { select: { dayCount: true } } },
    });
    if (!entry) {
      return { ok: false, error: "entryNotFound" } as const;
    }
    if (day > entry.plan.dayCount) {
      return { ok: false, error: "dayOutsidePlan" } as const;
    }

    let position: number | undefined;
    if (day !== entry.day) {
      const next = await nextPosition(tx, entry.planId, day);
      if (next === null) {
        return { ok: false, error: "dayFull" } as const;
      }
      position = next;
    }

    await tx.trainingPlanExercise.update({
      where: { id: entryId },
      data: { ...values, day, ...(position !== undefined && { position }) },
    });
    return { ok: true } as const;
  });
}

/** Tar bort ett moment. Ägarskapet ligger i DELETE-frågan. */
export async function removeTrainingExercise(
  userId: string,
  entryId: string,
): Promise<TrainingPlanResult> {
  const { count } = await prisma.trainingPlanExercise.deleteMany({
    where: { id: entryId, plan: { userId } },
  });
  return count === 1 ? { ok: true } : { ok: false, error: "entryNotFound" };
}

/**
 * Antal dagar i schemat. Moment och rubriker på dagar som försvinner tas bort
 * i samma transaktion. Schemat skapas om det inte finns.
 */
export async function setTrainingDayCount(
  userId: string,
  dayCount: number,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const plan = await tx.trainingPlan.upsert({
      where: { userId },
      create: { userId, dayCount },
      update: {},
      select: { id: true, dayTitles: true },
    });
    await tx.trainingPlanExercise.deleteMany({
      where: { planId: plan.id, day: { gt: dayCount } },
    });
    await tx.trainingPlan.update({
      where: { id: plan.id },
      data: { dayCount, dayTitles: plan.dayTitles.slice(0, dayCount) },
    });
  });
}

/** **Börja om**: tömmer schemat. Antalet dagar ligger kvar. Ingen historik sparas. */
export async function clearTrainingPlan(userId: string): Promise<void> {
  await prisma.$transaction([
    prisma.trainingPlanExercise.deleteMany({ where: { plan: { userId } } }),
    prisma.trainingPlan.updateMany({
      where: { userId },
      data: { dayTitles: [] },
    }),
  ]);
}

/**
 * **Lägg i min vecka** på ett färdigt program: schemat ersätts med programmets
 * pass, en dag per pass. Det som låg där innan sparas inte.
 */
export async function applyTrainingProgram(
  userId: string,
  programId: string,
): Promise<TrainingPlanResult> {
  const program = TRAINING_PROGRAMS.find(({ id }) => id === programId);
  if (!program) {
    return { ok: false, error: "programNotFound" };
  }
  const { dayCount, dayTitles, exercises } = programToTrainingPlan(program);

  await prisma.$transaction(async (tx) => {
    const plan = await tx.trainingPlan.upsert({
      where: { userId },
      create: { userId, dayCount, dayTitles },
      update: { dayCount, dayTitles },
      select: { id: true },
    });
    await tx.trainingPlanExercise.deleteMany({ where: { planId: plan.id } });
    await tx.trainingPlanExercise.createMany({
      data: exercises.map((exercise) => ({ ...exercise, planId: plan.id })),
    });
  });
  return { ok: true };
}
