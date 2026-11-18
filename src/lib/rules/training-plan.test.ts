import { describe, expect, it } from "vitest";

import {
  EMPTY_TRAINING_EXERCISE_FORM,
  applyExerciseChoice,
  buildTrainingDays,
  exerciseMatchesQuery,
  exerciseToFormValues,
  exercisesOutsideDays,
  findExerciseByName,
  formatDuration,
  formatDurationRange,
  formatTrainingExercise,
  parseProgramSets,
  parseTreadmill,
  programToTrainingPlan,
} from "@/lib/rules/training-plan";
import { findExercise } from "@/lib/schemas/exercises";
import { TRAINING_PROGRAMS } from "@/lib/schemas/training-programs";
import {
  DISTANCE_MAX_METERS,
  DURATION_MAX_SECONDS,
  EXERCISES_PER_DAY_MAX,
  EXERCISE_NAME_MAX,
  EXERCISE_NOTE_MAX,
  REPS_MAX,
  SETS_MAX,
  trainingExerciseSchema,
  type TrainingExerciseValues,
} from "@/lib/schemas/training-plan";

const base: TrainingExerciseValues = {
  name: "Knäböj",
  exerciseId: "knaboj",
  note: null,
  kind: "reps",
  sets: 3,
  reps: 10,
  repsMax: null,
  durationSeconds: null,
  durationMaxSeconds: null,
  distanceMeters: null,
  perSide: false,
};

describe("formatDuration", () => {
  it("visar sekunder, minuter och timmar", () => {
    expect(formatDuration(45)).toBe("45 s");
    expect(formatDuration(600)).toBe("10 min");
    expect(formatDuration(90)).toBe("1 min 30 s");
    expect(formatDuration(3600)).toBe("1 h");
    expect(formatDuration(5400)).toBe("1 h 30 min");
  });
});

describe("formatDurationRange", () => {
  it("skriver enheten en gång när båda tiderna har samma", () => {
    expect(formatDurationRange(30, 40)).toBe("30–40 s");
    expect(formatDurationRange(600, 900)).toBe("10–15 min");
  });

  it("skriver ut båda enheterna annars", () => {
    expect(formatDurationRange(50, 120)).toBe("50 s–2 min");
  });

  it("utan max är det bara tiden", () => {
    expect(formatDurationRange(3600, null)).toBe("1 h");
  });
});

describe("formatTrainingExercise", () => {
  it("set × reps, med intervall och per sida", () => {
    expect(formatTrainingExercise(base)).toBe("3 × 10");
    expect(formatTrainingExercise({ ...base, repsMax: 12 })).toBe("3 × 10–12");
    expect(formatTrainingExercise({ ...base, perSide: true })).toBe(
      "3 × 10/sida",
    );
  });

  it("tid, med och utan set", () => {
    const time = {
      ...base,
      kind: "time" as const,
      sets: null,
      reps: null,
      durationSeconds: 3600,
    };
    expect(formatTrainingExercise(time)).toBe("1 h");
    expect(
      formatTrainingExercise({ ...time, sets: 3, durationSeconds: 45 }),
    ).toBe("3 × 45 s");
    expect(
      formatTrainingExercise({
        ...time,
        sets: 2,
        durationSeconds: 20,
        durationMaxSeconds: 30,
        perSide: true,
      }),
    ).toBe("2 × 20–30 s/sida");
  });

  it("sträcka i km med decimalkomma", () => {
    const distance = {
      ...base,
      kind: "distance" as const,
      sets: null,
      reps: null,
    };
    expect(formatTrainingExercise({ ...distance, distanceMeters: 5000 })).toBe(
      "5 km",
    );
    expect(formatTrainingExercise({ ...distance, distanceMeters: 2500 })).toBe(
      "2,5 km",
    );
  });
});

describe("buildTrainingDays", () => {
  const exercises = [
    { day: 1, position: 2, name: "Plankan" },
    { day: 1, position: 0, name: "Knäböj" },
    { day: 3, position: 0, name: "Padel" },
    { day: 5, position: 0, name: "Utanför" },
  ];

  it("ger alla dagar i ordning, även tomma (vilodagar)", () => {
    const days = buildTrainingDays(exercises, 3);
    expect(days.map((day) => day.day)).toEqual([1, 2, 3]);
    expect(days[0].exercises.map((e) => e.name)).toEqual(["Knäböj", "Plankan"]);
    expect(days[1].exercises).toEqual([]);
  });

  it("visar inte moment utanför schemats dagar", () => {
    const days = buildTrainingDays(exercises, 3);
    expect(days.flatMap((day) => day.exercises)).toHaveLength(3);
  });

  it("tar med rubrikerna, null när de saknas", () => {
    const days = buildTrainingDays([], 3, ["Helkropp A", "Helkropp B"]);
    expect(days.map((day) => day.title)).toEqual([
      "Helkropp A",
      "Helkropp B",
      null,
    ]);
  });
});

describe("exercisesOutsideDays", () => {
  it("ger momenten på dagarna som försvinner", () => {
    const exercises = [{ day: 5 }, { day: 2 }, { day: 4 }];
    expect(exercisesOutsideDays(exercises, 3)).toEqual([
      { day: 4 },
      { day: 5 },
    ]);
    expect(exercisesOutsideDays(exercises, 7)).toEqual([]);
  });
});

describe("formulärets värden", () => {
  it("ett tomt formulär med namn går igenom schemat som 3 × 10", () => {
    const parsed = trainingExerciseSchema.parse({
      ...EMPTY_TRAINING_EXERCISE_FORM,
      name: "Knäböj",
    });
    expect(parsed).toMatchObject({ kind: "reps", sets: 3, reps: 10 });
  });

  it("ett sparat moment blir samma moment igen", () => {
    const moments: TrainingExerciseValues[] = [
      { ...base, repsMax: 12, perSide: true, note: "Lugnt tempo" },
      {
        ...base,
        name: "Plankan",
        exerciseId: "plankan",
        kind: "time",
        reps: null,
        sets: 3,
        durationSeconds: 45,
      },
      {
        ...base,
        name: "Padel",
        exerciseId: "padel",
        kind: "time",
        sets: null,
        reps: null,
        durationSeconds: 3600,
        durationMaxSeconds: 5400,
      },
      {
        ...base,
        name: "Löpning",
        exerciseId: "lopning",
        kind: "distance",
        sets: null,
        reps: null,
        distanceMeters: 2500,
      },
    ];
    for (const moment of moments) {
      expect(
        trainingExerciseSchema.parse(exerciseToFormValues(moment)),
      ).toEqual(moment);
    }
  });

  it("tid i hela minuter visas i minuter, annars i sekunder", () => {
    const time = { ...base, kind: "time" as const, reps: null };
    expect(
      exerciseToFormValues({ ...time, durationSeconds: 600 }),
    ).toMatchObject({ duration: "10", durationUnit: "min" });
    expect(
      exerciseToFormValues({ ...time, durationSeconds: 90 }),
    ).toMatchObject({ duration: "90", durationUnit: "s" });
  });

  it("att välja en övning förväljer typen och enheten", () => {
    const plankan = findExercise("plankan")!;
    const padel = findExercise("padel")!;
    expect(
      applyExerciseChoice(EMPTY_TRAINING_EXERCISE_FORM, plankan),
    ).toMatchObject({
      name: "Plankan",
      exerciseId: "plankan",
      kind: "time",
      durationUnit: "s",
    });
    expect(
      applyExerciseChoice(EMPTY_TRAINING_EXERCISE_FORM, padel),
    ).toMatchObject({ kind: "time", durationUnit: "min" });
  });
});

describe("exerciseMatchesQuery", () => {
  const hipThrust = findExercise("hip-thrust")!;

  it("hittar på namnet och på sökorden, utan skillnad på stora och små bokstäver", () => {
    expect(exerciseMatchesQuery(hipThrust, "höftlyft")).toBe(true);
    expect(exerciseMatchesQuery(hipThrust, "HIP")).toBe(true);
    expect(exerciseMatchesQuery(hipThrust, "padel")).toBe(false);
  });

  it("en tom sökning passar alla", () => {
    expect(exerciseMatchesQuery(hipThrust, "  ")).toBe(true);
  });
});

describe("findExerciseByName", () => {
  it("hittar på exakt namn eller sökord", () => {
    expect(findExerciseByName("benpress")?.id).toBe("benpress");
    expect(findExerciseByName("Hip thrust")?.id).toBe("hip-thrust");
  });

  it("hoppar över programmens A1/B2 och tar första alternativet", () => {
    expect(findExerciseByName("A1 Benpress")?.id).toBe("benpress");
    expect(findExerciseByName("A1 Knäböj eller goblet squat")?.id).toBe(
      "knaboj",
    );
  });

  it("ger undefined för fritext", () => {
    expect(findExerciseByName("Min egen övning")).toBeUndefined();
  });
});

describe("parseProgramSets", () => {
  it("läser set × reps med intervall och per ben/sida", () => {
    expect(parseProgramSets("3 × 10–12")).toMatchObject({
      kind: "reps",
      sets: 3,
      reps: 10,
      repsMax: 12,
      perSide: false,
    });
    expect(parseProgramSets("2 × 10/ben")).toMatchObject({
      reps: 10,
      perSide: true,
    });
    expect(parseProgramSets("2 × 12 vardera")).toMatchObject({
      sets: 2,
      reps: 12,
      perSide: false,
    });
  });

  it("läser tid i sekunder och minuter", () => {
    expect(parseProgramSets("2 × 20–30 sek/sida")).toMatchObject({
      kind: "time",
      sets: 2,
      durationSeconds: 20,
      durationMaxSeconds: 30,
      perSide: true,
    });
    expect(parseProgramSets("5 min")).toMatchObject({
      kind: "time",
      sets: null,
      durationSeconds: 300,
    });
  });

  it("kastar för ett okänt format", () => {
    expect(() => parseProgramSets("lite grann")).toThrow();
  });
});

describe("parseTreadmill", () => {
  it("tar första tiden och sparar texten som anteckning", () => {
    expect(
      parseTreadmill("Efter styrkan: 10 min, 1 min raskt + 1 min lugnt × 5"),
    ).toMatchObject({
      name: "Gåband",
      exerciseId: "gaband",
      kind: "time",
      durationSeconds: 600,
      durationMaxSeconds: null,
      note: "Efter styrkan: 10 min, 1 min raskt + 1 min lugnt × 5",
    });
    expect(parseTreadmill("10–15 min rask gång")).toMatchObject({
      durationSeconds: 600,
      durationMaxSeconds: 900,
    });
  });
});

describe("programToTrainingPlan", () => {
  it("gör om programmet med en dag per pass och gåbandet sist", () => {
    const plan = programToTrainingPlan(TRAINING_PROGRAMS[0]);
    expect(plan.dayCount).toBe(3);
    expect(plan.dayTitles).toEqual(["Helkropp A", "Helkropp B", "Helkropp C"]);
    const day1 = plan.exercises.filter((e) => e.day === 1);
    expect(day1[0]).toMatchObject({
      name: "A1 Benpress",
      exerciseId: "benpress",
      sets: 3,
      reps: 12,
      position: 0,
    });
    expect(day1.at(-1)).toMatchObject({ name: "Gåband", kind: "time" });
  });

  // Alla nio program ska gå att lägga i veckan och hålla databasens gränser
  // (CHECK-villkoren i migreringen).
  it.each(TRAINING_PROGRAMS.map((program) => [program.id, program] as const))(
    "%s ryms i schemats gränser",
    (_, program) => {
      const plan = programToTrainingPlan(program);
      for (let day = 1; day <= plan.dayCount; day++) {
        expect(
          plan.exercises.filter((e) => e.day === day).length,
        ).toBeLessThanOrEqual(EXERCISES_PER_DAY_MAX);
      }
      for (const e of plan.exercises) {
        expect(e.name.length).toBeLessThanOrEqual(EXERCISE_NAME_MAX);
        expect((e.note ?? "").length).toBeLessThanOrEqual(EXERCISE_NOTE_MAX);
        expect(e.sets ?? 1).toBeLessThanOrEqual(SETS_MAX);
        expect(e.repsMax ?? REPS_MAX).toBeLessThanOrEqual(REPS_MAX);
        expect(
          e.durationMaxSeconds ?? e.durationSeconds ?? 0,
        ).toBeLessThanOrEqual(DURATION_MAX_SECONDS);
        expect(e.distanceMeters ?? 0).toBeLessThanOrEqual(DISTANCE_MAX_METERS);
        if (e.kind === "reps") {
          expect(e.sets).not.toBeNull();
          expect(e.reps).not.toBeNull();
        }
        if (e.kind === "time") {
          expect(e.durationSeconds).not.toBeNull();
        }
      }
    },
  );
});
