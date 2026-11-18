import { describe, expect, it } from "vitest";

import { EXERCISES } from "@/lib/schemas/exercises";
import {
  addTrainingExerciseSchema,
  trainingExerciseSchema,
} from "@/lib/schemas/training-plan";

describe("övningslistan", () => {
  it("har unika id:n, eftersom sparade moment pekar på dem", () => {
    const ids = EXERCISES.map((exercise) => exercise.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("har unika namn, så att förslagen inte står två gånger", () => {
    const names = EXERCISES.map((exercise) => exercise.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it("har sökord med små bokstäver och namn som ryms i fältet", () => {
    for (const exercise of EXERCISES) {
      expect(exercise.name.length).toBeLessThanOrEqual(60);
      for (const keyword of exercise.keywords) {
        expect(keyword).toBe(keyword.toLowerCase());
      }
    }
  });

  it("har MET bara för moment med tid eller sträcka, med Compendiums kod", () => {
    for (const exercise of EXERCISES.filter((e) => e.met)) {
      expect(exercise.kind).not.toBe("reps");
      expect(exercise.met?.code).toMatch(/^\d{5}$/);
      expect(exercise.met?.value).toBeGreaterThan(0);
    }
  });
});

describe("trainingExerciseSchema", () => {
  it("set × reps från formulärets text", () => {
    expect(
      trainingExerciseSchema.parse({
        kind: "reps",
        name: " Knäböj ",
        exerciseId: "knaboj",
        sets: "3",
        reps: "10",
        repsMax: "12",
        perSide: false,
        note: "",
        // Fält för andra typer ignoreras.
        distanceKm: "5",
      }),
    ).toEqual({
      name: "Knäböj",
      exerciseId: "knaboj",
      note: null,
      kind: "reps",
      sets: 3,
      reps: 10,
      repsMax: 12,
      durationSeconds: null,
      durationMaxSeconds: null,
      distanceMeters: null,
      perSide: false,
    });
  });

  it("tid i minuter eller sekunder sparas i sekunder", () => {
    expect(
      trainingExerciseSchema.parse({
        kind: "time",
        name: "Padel",
        duration: "60",
        durationUnit: "min",
      }),
    ).toMatchObject({ durationSeconds: 3600, sets: null });
    expect(
      trainingExerciseSchema.parse({
        kind: "time",
        name: "Plankan",
        sets: "3",
        duration: "45",
        durationMax: "60",
        durationUnit: "s",
      }),
    ).toMatchObject({ sets: 3, durationSeconds: 45, durationMaxSeconds: 60 });
  });

  it("sträcka i km med decimalkomma sparas i meter", () => {
    expect(
      trainingExerciseSchema.parse({
        kind: "distance",
        name: "Löpning",
        distanceKm: "2,5",
      }),
    ).toMatchObject({ distanceMeters: 2500, perSide: false });
  });

  it("ett okänt övnings-id blir fritext", () => {
    expect(
      trainingExerciseSchema.parse({
        kind: "time",
        name: "Något eget",
        exerciseId: "finns-inte",
        duration: "10",
        durationUnit: "min",
      }).exerciseId,
    ).toBeNull();
  });

  it.each([
    ["utan namn", { kind: "reps", name: " ", sets: "3", reps: "10" }],
    [
      "för långt namn",
      { kind: "reps", name: "x".repeat(61), sets: "3", reps: "10" },
    ],
    ["för många set", { kind: "reps", name: "K", sets: "21", reps: "10" }],
    [
      "reps som inte är heltal",
      { kind: "reps", name: "K", sets: "3", reps: "1,5" },
    ],
    [
      "reps upp till som är färre",
      { kind: "reps", name: "K", sets: "3", reps: "10", repsMax: "8" },
    ],
    [
      "tid över 6 timmar",
      { kind: "time", name: "K", duration: "361", durationUnit: "min" },
    ],
    [
      "tid upp till som är kortare",
      {
        kind: "time",
        name: "K",
        duration: "30",
        durationMax: "20",
        durationUnit: "s",
      },
    ],
    ["tid utan enhet", { kind: "time", name: "K", duration: "30" }],
    ["sträcka under 0,1 km", { kind: "distance", name: "K", distanceKm: "0" }],
    ["sträcka över 100 km", { kind: "distance", name: "K", distanceKm: "101" }],
    ["okänd typ", { kind: "vikt", name: "K" }],
    [
      "för lång anteckning",
      { kind: "reps", name: "K", sets: "3", reps: "10", note: "x".repeat(121) },
    ],
  ])("stoppar %s", (_, input) => {
    expect(trainingExerciseSchema.safeParse(input).success).toBe(false);
  });
});

describe("addTrainingExerciseSchema", () => {
  it("kräver en dag 1–7", () => {
    const exercise = { kind: "reps", name: "K", sets: "3", reps: "10" };
    expect(
      addTrainingExerciseSchema.safeParse({ day: 1, exercise }).success,
    ).toBe(true);
    expect(
      addTrainingExerciseSchema.safeParse({ day: 8, exercise }).success,
    ).toBe(false);
  });
});
