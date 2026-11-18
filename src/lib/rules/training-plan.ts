// Träningsschemat (#73): hur ett moment visas, schemats dagar, formulärets
// värden, sökningen i övningslistan och hur ett färdigt program blir ett schema.

import {
  EXERCISES,
  findExercise,
  type Exercise,
} from "@/lib/schemas/exercises";
import type { TrainingProgram } from "@/lib/schemas/training-programs";
import {
  TrainingExerciseKind,
  type DurationUnit,
  type TrainingExerciseValues,
} from "@/lib/schemas/training-plan";

// ─── Visa ett moment ─────────────────────────────────────────────────────────

/** "45 s", "10 min", "1 h 30 min", "1 min 30 s". */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const parts = [
    hours > 0 ? `${hours} h` : "",
    minutes > 0 ? `${minutes} min` : "",
    rest > 0 ? `${rest} s` : "",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : "0 s";
}

/** "30–40 s", "10–15 min", annars "50 s–2 min". Utan max: som formatDuration. */
export function formatDurationRange(
  seconds: number,
  maxSeconds: number | null,
): string {
  if (maxSeconds === null) {
    return formatDuration(seconds);
  }
  if (maxSeconds < 60) {
    return `${seconds}–${maxSeconds} s`;
  }
  if (seconds % 60 === 0 && maxSeconds % 60 === 0 && maxSeconds < 3600) {
    return `${seconds / 60}–${maxSeconds / 60} min`;
  }
  return `${formatDuration(seconds)}–${formatDuration(maxSeconds)}`;
}

/** "5 km", "2,5 km". */
export function formatDistance(meters: number): string {
  const km = (meters / 1000).toLocaleString("sv-SE", {
    maximumFractionDigits: 2,
  });
  return `${km} km`;
}

type ExerciseAmount = Pick<
  TrainingExerciseValues,
  | "kind"
  | "sets"
  | "reps"
  | "repsMax"
  | "durationSeconds"
  | "durationMaxSeconds"
  | "distanceMeters"
  | "perSide"
>;

/** Momentets upplägg: "3 × 10", "3 × 10–12/sida", "60 min", "2 × 30–40 s", "5 km". */
export function formatTrainingExercise(exercise: ExerciseAmount): string {
  const side = exercise.perSide ? "/sida" : "";
  switch (exercise.kind) {
    case TrainingExerciseKind.reps: {
      const reps =
        exercise.repsMax === null
          ? `${exercise.reps}`
          : `${exercise.reps}–${exercise.repsMax}`;
      return `${exercise.sets} × ${reps}${side}`;
    }
    case TrainingExerciseKind.time: {
      const time = formatDurationRange(
        exercise.durationSeconds ?? 0,
        exercise.durationMaxSeconds,
      );
      const sets = exercise.sets === null ? "" : `${exercise.sets} × `;
      return `${sets}${time}${side}`;
    }
    case TrainingExerciseKind.distance:
      return formatDistance(exercise.distanceMeters ?? 0);
  }
}

// ─── Schemats dagar ──────────────────────────────────────────────────────────

type PlacedExercise = { day: number; position: number };

export type TrainingDayView<T> = {
  /** Dag 1–7 i schemat. */
  day: number;
  /** Rubrik från ett färdigt program, t.ex. "Helkropp A", annars null. */
  title: string | null;
  /** Dagens moment i ordning. Tom = vilodag. */
  exercises: T[];
};

/**
 * Schemats dagar (Dag 1, Dag 2 …), varje dag med sina moment i ordning.
 * Moment utanför schemats dagar visas inte.
 */
export function buildTrainingDays<T extends PlacedExercise>(
  exercises: T[],
  dayCount: number,
  dayTitles: readonly string[] = [],
): TrainingDayView<T>[] {
  return Array.from({ length: dayCount }, (_, index) => {
    const day = index + 1;
    return {
      day,
      title: dayTitles[index] || null,
      exercises: exercises
        .filter((exercise) => exercise.day === day)
        .sort((a, b) => a.position - b.position),
    };
  });
}

/** Momenten som tas bort om schemat får `dayCount` dagar. Tom lista = inget att fråga om. */
export function exercisesOutsideDays<T extends { day: number }>(
  exercises: T[],
  dayCount: number,
): T[] {
  return exercises
    .filter((exercise) => exercise.day > dayCount)
    .sort((a, b) => a.day - b.day);
}

// ─── Formuläret ──────────────────────────────────────────────────────────────

/** Formulärets fält som text, som de står i rutorna. Skickas som de är till servern. */
export type TrainingExerciseFormValues = {
  name: string;
  exerciseId: string;
  note: string;
  kind: TrainingExerciseKind;
  sets: string;
  reps: string;
  repsMax: string;
  perSide: boolean;
  duration: string;
  durationMax: string;
  durationUnit: DurationUnit;
  distanceKm: string;
};

/** Ett nytt moment: 3 × 10 förifyllt, så att det räcker att skriva namnet. */
export const EMPTY_TRAINING_EXERCISE_FORM: TrainingExerciseFormValues = {
  name: "",
  exerciseId: "",
  note: "",
  kind: TrainingExerciseKind.reps,
  sets: "3",
  reps: "10",
  repsMax: "",
  perSide: false,
  duration: "",
  durationMax: "",
  durationUnit: "min",
  distanceKm: "",
};

function decimalText(value: number): string {
  return String(value).replace(".", ",");
}

/** Ett sparat moment som formulärets fält, för att ändra det. */
export function exerciseToFormValues(
  exercise: TrainingExerciseValues,
): TrainingExerciseFormValues {
  const { durationSeconds, durationMaxSeconds } = exercise;
  // Minuter om båda tiderna är hela minuter, annars sekunder.
  const unit: DurationUnit =
    durationSeconds !== null &&
    durationSeconds % 60 === 0 &&
    (durationMaxSeconds === null || durationMaxSeconds % 60 === 0)
      ? "min"
      : "s";
  const perUnit = unit === "min" ? 60 : 1;

  return {
    ...EMPTY_TRAINING_EXERCISE_FORM,
    name: exercise.name,
    exerciseId: exercise.exerciseId ?? "",
    note: exercise.note ?? "",
    kind: exercise.kind,
    sets: exercise.sets === null ? "" : String(exercise.sets),
    reps:
      exercise.reps === null
        ? EMPTY_TRAINING_EXERCISE_FORM.reps
        : String(exercise.reps),
    repsMax: exercise.repsMax === null ? "" : String(exercise.repsMax),
    perSide: exercise.perSide,
    duration:
      durationSeconds === null ? "" : decimalText(durationSeconds / perUnit),
    durationMax:
      durationMaxSeconds === null
        ? ""
        : decimalText(durationMaxSeconds / perUnit),
    durationUnit: unit,
    distanceKm:
      exercise.distanceMeters === null
        ? ""
        : decimalText(exercise.distanceMeters / 1000),
  };
}

/**
 * Formulärets fält när man väljer en övning ur listan: typen förväljs.
 * Statiska övningar (plankan, wall sit) mäts i sekunder, annan tid i minuter.
 * Fält som användaren redan har fyllt i ligger kvar.
 */
export function applyExerciseChoice(
  form: TrainingExerciseFormValues,
  exercise: Exercise,
): TrainingExerciseFormValues {
  const isStatic =
    exercise.kind === TrainingExerciseKind.time &&
    exercise.group === "Med kroppsvikten";
  return {
    ...form,
    name: exercise.name,
    exerciseId: exercise.id,
    kind: exercise.kind,
    durationUnit:
      exercise.kind === TrainingExerciseKind.time
        ? isStatic
          ? "s"
          : "min"
        : form.durationUnit,
    sets:
      isStatic && form.sets === ""
        ? EMPTY_TRAINING_EXERCISE_FORM.sets
        : form.sets,
  };
}

// ─── Sökningen i övningslistan ───────────────────────────────────────────────

function normalize(text: string): string {
  return text.trim().toLocaleLowerCase("sv-SE");
}

/** Om övningen passar sökningen, på namnet eller ett sökord. Tom sökning passar alla. */
export function exerciseMatchesQuery(
  exercise: Exercise,
  query: string,
): boolean {
  const q = normalize(query);
  if (q === "") {
    return true;
  }
  return (
    normalize(exercise.name).includes(q) ||
    exercise.keywords.some((keyword) => keyword.includes(q))
  );
}

/**
 * Övningen som har exakt det här namnet eller sökordet, utan skillnad på stora
 * och små bokstäver. Programmens "A1 Benpress" hittar Benpress, och
 * "Knäböj eller goblet squat" hittar Knäböj.
 */
export function findExerciseByName(name: string): Exercise | undefined {
  const withoutPrefix = normalize(name).replace(/^[a-zåäö]\d+\s+/, "");
  const candidates = [withoutPrefix, withoutPrefix.split(" eller ")[0]];
  for (const candidate of candidates) {
    const match = EXERCISES.find(
      (exercise) =>
        normalize(exercise.name) === candidate ||
        exercise.keywords.includes(candidate),
    );
    if (match) {
      return match;
    }
  }
  return undefined;
}

// ─── Färdiga program ─────────────────────────────────────────────────────────

type ExerciseAmountOnly = Omit<
  TrainingExerciseValues,
  "name" | "exerciseId" | "note"
>;

const NO_AMOUNT: ExerciseAmountOnly = {
  kind: TrainingExerciseKind.reps,
  sets: null,
  reps: null,
  repsMax: null,
  durationSeconds: null,
  durationMaxSeconds: null,
  distanceMeters: null,
  perSide: false,
};

/**
 * Programmens upplägg som text ("3 × 10–12", "2 × 10/ben", "2 × 20–30 sek/sida",
 * "5 min") som ett moments fält. "/ben" och "/sida" blir båda per sida.
 * "2 × 12 vardera" (två övningar i samma moment, t.ex. "Bicepscurl +
 * tricepspress") blir 2 × 12, eftersom namnet säger att det gäller båda.
 * Kastar för ett format som inte känns igen. Testerna går igenom alla program.
 */
export function parseProgramSets(text: string): ExerciseAmountOnly {
  const setsMatch =
    /^(\d+) × (\d+)(?:–(\d+))?( sek)?(?:\/(?:ben|sida))?(?: vardera)?$/.exec(
      text,
    );
  if (setsMatch) {
    const [, sets, low, high, seconds] = setsMatch;
    const perSide = /\/(ben|sida)\b/.test(text);
    if (seconds) {
      return {
        ...NO_AMOUNT,
        kind: TrainingExerciseKind.time,
        sets: Number(sets),
        durationSeconds: Number(low),
        durationMaxSeconds: high ? Number(high) : null,
        perSide,
      };
    }
    return {
      ...NO_AMOUNT,
      kind: TrainingExerciseKind.reps,
      sets: Number(sets),
      reps: Number(low),
      repsMax: high ? Number(high) : null,
      perSide,
    };
  }

  const minutesMatch = /^(\d+)(?:–(\d+))? min$/.exec(text);
  if (minutesMatch) {
    return {
      ...NO_AMOUNT,
      kind: TrainingExerciseKind.time,
      durationSeconds: Number(minutesMatch[1]) * 60,
      durationMaxSeconds: minutesMatch[2] ? Number(minutesMatch[2]) * 60 : null,
    };
  }

  throw new Error(`Okänt upplägg i programmet: "${text}"`);
}

/**
 * Gåbandet efter passet, t.ex. "Efter styrkan: 10–15 min rask gång", som ett
 * moment med tid. Första tiden i texten är tiden, hela texten blir anteckningen.
 */
export function parseTreadmill(text: string): TrainingExerciseValues {
  const match = /(\d+)(?:–(\d+))? min/.exec(text);
  if (!match) {
    throw new Error(`Ingen tid för gåbandet: "${text}"`);
  }
  const treadmill = findExercise("gaband");
  return {
    ...NO_AMOUNT,
    name: treadmill?.name ?? "Gåband",
    exerciseId: treadmill?.id ?? null,
    note: text,
    kind: TrainingExerciseKind.time,
    durationSeconds: Number(match[1]) * 60,
    durationMaxSeconds: match[2] ? Number(match[2]) * 60 : null,
  };
}

export type TrainingPlanFromProgram = {
  dayCount: number;
  dayTitles: string[];
  exercises: (TrainingExerciseValues & { day: number; position: number })[];
};

/**
 * Ett färdigt program som ett schema: en dag per pass, rubriken utan "Dag 1 – ",
 * övningarna i ordning och gåbandet sist.
 */
export function programToTrainingPlan(
  program: TrainingProgram,
): TrainingPlanFromProgram {
  return {
    dayCount: program.days.length,
    dayTitles: program.days.map((day) => day.title.replace(/^Dag \d+ – /, "")),
    exercises: program.days.flatMap((programDay, index) => {
      const day = index + 1;
      const exercises: TrainingExerciseValues[] = [
        ...programDay.exercises.map((exercise) => ({
          ...parseProgramSets(exercise.sets),
          name: exercise.name,
          exerciseId: findExerciseByName(exercise.name)?.id ?? null,
          note: exercise.note || null,
        })),
        parseTreadmill(programDay.treadmill),
      ];
      return exercises.map((exercise, position) => ({
        ...exercise,
        day,
        position,
      }));
    }),
  };
}
