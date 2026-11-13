import { describe, expect, it } from "vitest";

import {
  formatPortionLevelDayKcal,
  portionLevelDayKcal,
  PORTION_LEVELS,
  PORTION_LEVEL_EXTRA_KCAL,
  PORTION_LEVEL_EXAMPLES,
  PORTION_LEVEL_LABELS,
  setPortionLevelSchema,
} from "@/lib/schemas/portion";

describe("portionsnivåer", () => {
  it("börjar med standard (som recepten) och växer", () => {
    expect(PORTION_LEVELS[0]).toBe("standard");
    expect(PORTION_LEVEL_EXTRA_KCAL.standard).toBe(0);
    const extras = PORTION_LEVELS.map(
      (level) => PORTION_LEVEL_EXTRA_KCAL[level],
    );
    expect(extras).toEqual([...extras].sort((a, b) => a - b));
    expect(new Set(extras).size).toBe(extras.length);
  });

  it("heter Smal, Medium, Large och XL", () => {
    expect(PORTION_LEVELS.map((level) => PORTION_LEVEL_LABELS[level])).toEqual([
      "Smal",
      "Medium",
      "Large",
      "XL",
    ]);
  });

  it("visar ungefärligt snitt i kcal per dag för varje nivå", () => {
    expect(PORTION_LEVELS.map((level) => portionLevelDayKcal(level))).toEqual([
      1650, 2150, 2550, 2950,
    ]);
    expect(formatPortionLevelDayKcal("standard")).toBe("ca 1 650 kcal/dag");
    expect(formatPortionLevelDayKcal("storst")).toBe("ca 2 950 kcal/dag");
  });

  it("har minst ett exempel för varje nivå", () => {
    for (const level of PORTION_LEVELS) {
      expect(PORTION_LEVEL_EXAMPLES[level].length).toBeGreaterThan(0);
    }
  });
});

describe("setPortionLevelSchema", () => {
  it("godkänner en nivå som finns", () => {
    expect(setPortionLevelSchema.parse({ portionLevel: "storre" })).toEqual({
      portionLevel: "storre",
    });
  });

  it("underkänner en nivå som inte finns eller saknas", () => {
    expect(
      setPortionLevelSchema.safeParse({ portionLevel: "jatte" }).success,
    ).toBe(false);
    expect(setPortionLevelSchema.safeParse({}).success).toBe(false);
  });
});
