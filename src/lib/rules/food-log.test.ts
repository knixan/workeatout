import { describe, expect, it } from "vitest";

import {
  buildDiaryDay,
  defaultDiaryMeal,
  foodLogNutrition,
  formatFoodLogAmount,
  formatKcal,
  formatMacros,
  isAmountAllowed,
  kcalGoalText,
  macroSegments,
} from "@/lib/rules/food-log";
import type { DiaryMeal, FoodLogUnit } from "@/lib/schemas/food-log";

function entry(
  meal: DiaryMeal,
  amount: number,
  unit: FoodLogUnit,
  kcalPerBase: number,
  macros: [number, number, number] = [0, 0, 0],
) {
  const [proteinPerBase, carbsPerBase, fatPerBase] = macros;
  return {
    id: `${meal}-${amount}`,
    meal,
    amount,
    unit,
    kcalPerBase,
    proteinPerBase,
    carbsPerBase,
    fatPerBase,
  };
}

describe("foodLogNutrition", () => {
  it("räknar portioner × värdena per portion", () => {
    expect(
      foodLogNutrition(entry("middag", 1.5, "portion", 520, [40, 45, 18])),
    ).toEqual({ kcal: 780, protein: 60, carbs: 67.5, fat: 27 });
  });

  it("räknar gram × värdena per 100 g", () => {
    expect(
      foodLogNutrition(entry("frukost", 120, "g", 89, [1.1, 20, 0.3])),
    ).toEqual({
      kcal: 106.8,
      protein: expect.closeTo(1.32),
      carbs: 24,
      fat: expect.closeTo(0.36),
    });
  });
});

describe("buildDiaryDay", () => {
  it("visar alla måltider i dagens ordning, även tomma", () => {
    const day = buildDiaryDay([]);
    expect(day.meals.map((m) => m.meal)).toEqual([
      "frukost",
      "lunch",
      "middag",
      "kvallsmat",
      "mellanmal",
    ]);
    expect(day.total).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
    expect(day.count).toBe(0);
  });

  it("grupperar posterna per måltid och summerar dag och måltid", () => {
    const day = buildDiaryDay([
      entry("frukost", 1, "portion", 350, [12, 55, 8]),
      entry("mellanmal", 120, "g", 89, [1, 20, 0]),
      entry("frukost", 200, "g", 64, [3.4, 4.8, 3]),
    ]);

    const frukost = day.meals.find((m) => m.meal === "frukost")!;
    expect(frukost.entries).toHaveLength(2);
    expect(frukost.total).toEqual({
      kcal: 478,
      protein: 19,
      carbs: 65,
      fat: 14,
    });
    expect(day.total.kcal).toBe(585);
    expect(day.count).toBe(3);
  });

  it("behåller ordningen inom måltiden (som de loggades)", () => {
    const day = buildDiaryDay([
      { ...entry("lunch", 1, "portion", 500), id: "forst" },
      { ...entry("lunch", 1, "portion", 100), id: "sedan" },
    ]);
    expect(day.meals[1].entries.map((e) => e.id)).toEqual(["forst", "sedan"]);
  });

  it("räknar dagens summa på oavrundade värden", () => {
    // 3 × 33,4 kcal = 100,2 → 100. Avrundat per post: 3 × 33 = 99.
    const day = buildDiaryDay([
      entry("frukost", 1, "portion", 33.4),
      entry("lunch", 1, "portion", 33.4),
      entry("middag", 1, "portion", 33.4),
    ]);
    expect(day.total.kcal).toBe(100);
  });
});

describe("texterna", () => {
  it("visar kcal som ca-värde med mellanslag i tusental", () => {
    // Intl skriver ett hårt mellanslag (U+00A0) i tusental.
    expect(formatKcal(1234.4)).toBe("ca 1 234 kcal");
  });

  it("visar mängden med rätt böjning", () => {
    expect(formatFoodLogAmount(1, "portion")).toBe("1 portion");
    expect(formatFoodLogAmount(1.5, "portion")).toBe("1,5 portioner");
    expect(formatFoodLogAmount(150, "g")).toBe("150 g");
  });

  it("visar makron avrundade", () => {
    expect(
      formatMacros({ kcal: 0, protein: 19.6, carbs: 65.2, fat: 14.4 }),
    ).toBe("ca 20 g protein · 65 g kolhydrater · 14 g fett");
  });
});

describe("eget dagsmål", () => {
  it("säger hur mycket som är kvar eller över, utan råd", () => {
    expect(kcalGoalText(1450, 1800)).toBe(
      "ca 350 kcal kvar till ditt mål på 1 800 kcal",
    );
    expect(kcalGoalText(1920, 1800)).toBe(
      "ca 120 kcal över ditt mål på 1 800 kcal",
    );
    expect(kcalGoalText(1800, 1800)).toBe("Precis ditt mål på 1 800 kcal");
  });
});

describe("macroSegments", () => {
  const day = { kcal: 1095, protein: 104, carbs: 130, fat: 12 };

  it("räknar kcal per makro: 4 för protein och kolhydrater, 9 för fett", () => {
    expect(macroSegments(day, null).map((s) => [s.macro, s.kcal])).toEqual([
      ["protein", 416],
      ["carbs", 520],
      ["fat", 108],
    ]);
  });

  it("fyller hela stapeln utan mål", () => {
    const shares = macroSegments(day, null).map((s) => s.share);
    expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  it("räknar andelarna mot målet", () => {
    const [protein] = macroSegments(day, 1800);
    expect(protein.share).toBeCloseTo(416 / 1800);
  });

  it("går aldrig utanför stapeln när dagen är över målet", () => {
    const shares = macroSegments(day, 500).map((s) => s.share);
    expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  it("ger inga delar för en tom dag", () => {
    expect(
      macroSegments({ kcal: 0, protein: 0, carbs: 0, fat: 0 }, 1800),
    ).toEqual([]);
  });
});

describe("defaultDiaryMeal", () => {
  it("gissar måltid efter klockan", () => {
    expect(defaultDiaryMeal(7)).toBe("frukost");
    expect(defaultDiaryMeal(12)).toBe("lunch");
    expect(defaultDiaryMeal(15)).toBe("mellanmal");
    expect(defaultDiaryMeal(18)).toBe("middag");
    expect(defaultDiaryMeal(21)).toBe("kvallsmat");
    expect(defaultDiaryMeal(2)).toBe("kvallsmat");
  });
});

describe("isAmountAllowed", () => {
  it("begränsar portioner men inte gram (de har en egen gräns)", () => {
    expect(isAmountAllowed(20, "portion")).toBe(true);
    expect(isAmountAllowed(21, "portion")).toBe(false);
    expect(isAmountAllowed(500, "g")).toBe(true);
  });
});
