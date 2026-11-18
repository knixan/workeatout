// Träningsschemat på Min vecka (#73): typer, gränser, etiketter och zod-scheman.
// Typen (`TrainingExerciseKind`) kommer från prisma/schema.prisma. Samma gränser
// som CHECK-villkoren i migreringen 20261118120000_traningsschema.
//
// Schemat är användardata: det visas bara för användaren och loggas aldrig.
import { z } from "zod";

import { TrainingExerciseKind } from "@/generated/prisma/enums";
import { findExercise } from "@/lib/schemas/exercises";
import { PLAN_DAYS_MAX, PLAN_DAYS_MIN } from "@/lib/schemas/meal-plan";

export { TrainingExerciseKind };

// ─── Typer och gränser ───────────────────────────────────────────────────────

/** Typerna i den ordning de visas i formuläret. */
export const TRAINING_EXERCISE_KINDS = Object.values(TrainingExerciseKind);

export const TRAINING_EXERCISE_KIND_LABELS: Record<
  TrainingExerciseKind,
  string
> = {
  reps: "Set × reps",
  time: "Tid",
  distance: "Sträcka",
};

/** Antal dagar i ett nytt schema. Användaren kan välja 1–7. */
export const TRAINING_PLAN_DAYS_DEFAULT = 3;

export const EXERCISE_NAME_MAX = 60;
export const EXERCISE_NOTE_MAX = 120;
export const EXERCISES_PER_DAY_MAX = 15;
export const SETS_MAX = 20;
export const REPS_MAX = 100;
/** 6 timmar. */
export const DURATION_MAX_SECONDS = 6 * 60 * 60;
export const DISTANCE_MIN_METERS = 100;
export const DISTANCE_MAX_METERS = 100_000;

/** Tiden skrivs i minuter eller sekunder. */
export const DURATION_UNITS = ["min", "s"] as const;
export type DurationUnit = (typeof DURATION_UNITS)[number];

export const DURATION_UNIT_LABELS: Record<DurationUnit, string> = {
  min: "minuter",
  s: "sekunder",
};

const SECONDS_PER_UNIT: Record<DurationUnit, number> = { min: 60, s: 1 };

// ─── Fält ────────────────────────────────────────────────────────────────────

/** Tom sträng, null och undefined från formuläret blir undefined. */
function emptyToUndefined(value: unknown): unknown {
  return value === null || (typeof value === "string" && value.trim() === "")
    ? undefined
    : value;
}

/** Ett heltal min–max från ett formulär ("12") eller från kod (12). */
function integer(label: string, min: number, max: number) {
  const message = `${label}: skriv ett heltal ${min}–${max}`;
  return z.coerce
    .number(message)
    .int(message)
    .min(min, message)
    .max(max, message);
}

/** Som integer, men får lämnas tomt. */
function optionalInteger(label: string, min: number, max: number) {
  return z.preprocess(emptyToUndefined, integer(label, min, max).optional());
}

/** Ett tal större än 0 med högst en decimal, t.ex. "2,5" eller 2.5. */
function decimal(label: string) {
  const message = `${label}: skriv ett tal, t.ex. 2,5`;
  return z.coerce
    .string()
    .trim()
    .transform((value) => value.replace(",", "."))
    .pipe(
      z
        .string()
        .regex(/^\d+(\.\d)?$/, message)
        .transform(Number)
        .refine((value) => value > 0, message),
    );
}

const dayNumber = z.coerce
  .number("Välj en dag")
  .int("Välj en dag")
  .min(PLAN_DAYS_MIN, "Välj en dag")
  .max(PLAN_DAYS_MAX, "Välj en dag");

const nameSchema = z
  .string("Skriv vad du ska göra")
  .trim()
  .min(1, "Skriv vad du ska göra")
  .max(EXERCISE_NAME_MAX, `Namnet får vara högst ${EXERCISE_NAME_MAX} tecken`);

const noteSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .max(
      EXERCISE_NOTE_MAX,
      `Anteckningen får vara högst ${EXERCISE_NOTE_MAX} tecken`,
    )
    .optional(),
);

/** Övningens id i övningslistan. Ett okänt id blir null (fritext). */
const exerciseIdSchema = z.preprocess(
  emptyToUndefined,
  z.string().max(EXERCISE_NAME_MAX).optional(),
);

// ─── Ett moment ──────────────────────────────────────────────────────────────

/** Ett moment som det sparas: alla fält finns, de som inte hör till typen är null. */
export type TrainingExerciseValues = {
  name: string;
  exerciseId: string | null;
  note: string | null;
  kind: TrainingExerciseKind;
  sets: number | null;
  reps: number | null;
  repsMax: number | null;
  durationSeconds: number | null;
  durationMaxSeconds: number | null;
  distanceMeters: number | null;
  perSide: boolean;
};

const common = {
  name: nameSchema,
  exerciseId: exerciseIdSchema,
  note: noteSchema,
};

const repsInput = z
  .object({
    ...common,
    kind: z.literal(TrainingExerciseKind.reps),
    sets: integer("Set", 1, SETS_MAX),
    reps: integer("Reps", 1, REPS_MAX),
    repsMax: optionalInteger("Reps upp till", 1, REPS_MAX),
    perSide: z.boolean().default(false),
  })
  .refine(({ reps, repsMax }) => repsMax === undefined || repsMax > reps, {
    message: "Reps upp till måste vara fler än reps",
    path: ["repsMax"],
  });

const timeInput = z
  .object({
    ...common,
    kind: z.literal(TrainingExerciseKind.time),
    sets: optionalInteger("Set", 1, SETS_MAX),
    duration: decimal("Tid"),
    durationMax: z.preprocess(
      emptyToUndefined,
      decimal("Tid upp till").optional(),
    ),
    durationUnit: z.enum(DURATION_UNITS, "Välj minuter eller sekunder"),
    perSide: z.boolean().default(false),
  })
  .transform(({ duration, durationMax, durationUnit, ...rest }) => ({
    ...rest,
    durationSeconds: Math.round(duration * SECONDS_PER_UNIT[durationUnit]),
    durationMaxSeconds:
      durationMax === undefined
        ? undefined
        : Math.round(durationMax * SECONDS_PER_UNIT[durationUnit]),
  }))
  .refine(
    ({ durationSeconds }) =>
      durationSeconds >= 1 && durationSeconds <= DURATION_MAX_SECONDS,
    { message: "Tiden får vara högst 6 timmar", path: ["duration"] },
  )
  .refine(
    ({ durationSeconds, durationMaxSeconds }) =>
      durationMaxSeconds === undefined ||
      (durationMaxSeconds > durationSeconds &&
        durationMaxSeconds <= DURATION_MAX_SECONDS),
    {
      message: "Tid upp till måste vara längre än tiden och högst 6 timmar",
      path: ["durationMax"],
    },
  );

const distanceInput = z
  .object({
    ...common,
    kind: z.literal(TrainingExerciseKind.distance),
    distanceKm: decimal("Sträcka"),
  })
  .transform(({ distanceKm, ...rest }) => ({
    ...rest,
    distanceMeters: Math.round(distanceKm * 1000),
  }))
  .refine(
    ({ distanceMeters }) =>
      distanceMeters >= DISTANCE_MIN_METERS &&
      distanceMeters <= DISTANCE_MAX_METERS,
    {
      message: `Sträckan får vara ${(DISTANCE_MIN_METERS / 1000).toLocaleString("sv-SE")}–${DISTANCE_MAX_METERS / 1000} km`,
      path: ["distanceKm"],
    },
  );

/**
 * Ett moment från formuläret. Bara fälten för vald typ krävs, de andra
 * ignoreras. Tiden skrivs i minuter eller sekunder och sparas i sekunder,
 * sträckan skrivs i km och sparas i meter.
 */
export const trainingExerciseSchema = z
  .discriminatedUnion(
    "kind",
    [repsInput, timeInput, distanceInput],
    "Välj hur momentet mäts",
  )
  .transform((input): TrainingExerciseValues => {
    const values: TrainingExerciseValues = {
      name: input.name,
      exerciseId:
        input.exerciseId && findExercise(input.exerciseId)
          ? input.exerciseId
          : null,
      note: input.note ?? null,
      kind: input.kind,
      sets: null,
      reps: null,
      repsMax: null,
      durationSeconds: null,
      durationMaxSeconds: null,
      distanceMeters: null,
      perSide: false,
    };
    switch (input.kind) {
      case TrainingExerciseKind.reps:
        return {
          ...values,
          sets: input.sets,
          reps: input.reps,
          repsMax: input.repsMax ?? null,
          perSide: input.perSide,
        };
      case TrainingExerciseKind.time:
        return {
          ...values,
          sets: input.sets ?? null,
          durationSeconds: input.durationSeconds,
          durationMaxSeconds: input.durationMaxSeconds ?? null,
          perSide: input.perSide,
        };
      case TrainingExerciseKind.distance:
        return { ...values, distanceMeters: input.distanceMeters };
    }
  });

export type TrainingExerciseInput = z.input<typeof trainingExerciseSchema>;

// ─── Actions ─────────────────────────────────────────────────────────────────

/** **Lägg till moment** på en dag. */
export const addTrainingExerciseSchema = z.object({
  day: dayNumber,
  exercise: trainingExerciseSchema,
});

/** Ändra ett moment, eller flytta det till en annan dag. */
export const updateTrainingExerciseSchema = z.object({
  entryId: z.string().min(1, "Momentet finns inte längre"),
  day: dayNumber,
  exercise: trainingExerciseSchema,
});

/** Ta bort ett moment. Servern kontrollerar att det är användarens. */
export const removeTrainingExerciseSchema = z.object({
  entryId: z.string().min(1, "Momentet finns inte längre"),
});

/** Antal dagar i schemat. Moment på dagar som försvinner tas bort. Klienten frågar först. */
export const setTrainingDayCountSchema = z.object({
  dayCount: z.coerce
    .number()
    .int()
    .min(
      PLAN_DAYS_MIN,
      `Välj mellan ${PLAN_DAYS_MIN} och ${PLAN_DAYS_MAX} dagar`,
    )
    .max(
      PLAN_DAYS_MAX,
      `Välj mellan ${PLAN_DAYS_MIN} och ${PLAN_DAYS_MAX} dagar`,
    ),
});

/** **Lägg i min vecka** på ett färdigt program. Ersätter schemat. */
export const applyTrainingProgramSchema = z.object({
  programId: z.string().min(1, "Välj ett program").max(40),
});

/** Fel som användaren kan åtgärda. */
export const TRAINING_PLAN_ERRORS = {
  dayOutsidePlan: "Dagen finns inte i ditt schema",
  dayFull: `En dag kan ha högst ${EXERCISES_PER_DAY_MAX} moment`,
  entryNotFound: "Momentet finns inte längre. Ladda om sidan.",
  programNotFound: "Programmet finns inte. Välj ett annat.",
} as const;

export type TrainingPlanError = keyof typeof TRAINING_PLAN_ERRORS;
