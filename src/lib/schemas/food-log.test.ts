import { describe, expect, it } from "vitest";

import {
  FOOD_DIARY_CONSENT_VERSION,
  MEAL_SLOT_DIARY_MEAL,
  barcodeSchema,
  foodSearchSchema,
  giveConsentSchema,
  logCustomFoodSchema,
  logMenuEntrySchema,
  setKcalGoalSchema,
} from "@/lib/schemas/food-log";
import { MEAL_SLOTS } from "@/lib/schemas/meal-plan";

describe("giveConsentSchema", () => {
  it("kräver en ikryssad ruta och den nuvarande texten", () => {
    expect(
      giveConsentSchema.safeParse({
        consent: true,
        version: FOOD_DIARY_CONSENT_VERSION,
      }).success,
    ).toBe(true);
    expect(
      giveConsentSchema.safeParse({
        consent: false,
        version: FOOD_DIARY_CONSENT_VERSION,
      }).success,
    ).toBe(false);
    expect(
      giveConsentSchema.safeParse({ consent: "true", version: 1 }).success,
    ).toBe(false);
    expect(
      giveConsentSchema.safeParse({
        consent: true,
        version: FOOD_DIARY_CONSENT_VERSION - 1,
      }).success,
    ).toBe(false);
  });
});

describe("MEAL_SLOT_DIARY_MEAL", () => {
  it("har en måltid för varje plats i menyn", () => {
    for (const slot of MEAL_SLOTS) {
      expect(MEAL_SLOT_DIARY_MEAL[slot]).toBeDefined();
    }
    expect(MEAL_SLOT_DIARY_MEAL.middag_sas).toBe("middag");
    expect(MEAL_SLOT_DIARY_MEAL.mellanmal_2).toBe("mellanmal");
  });
});

describe("logMenuEntrySchema", () => {
  const valid = { entryId: "rad-1", date: "2026-11-17", portions: "1,5" };

  it("tar portioner med komma", () => {
    expect(logMenuEntrySchema.parse(valid).portions).toBe(1.5);
  });

  it("stoppar 0, negativa, för många och fler än en decimal", () => {
    for (const portions of ["0", "-1", "21", "1,25", "en"]) {
      expect(logMenuEntrySchema.safeParse({ ...valid, portions }).success).toBe(
        false,
      );
    }
  });

  it("stoppar datum som inte finns", () => {
    expect(
      logMenuEntrySchema.safeParse({ ...valid, date: "2026-02-30" }).success,
    ).toBe(false);
  });
});

describe("logCustomFoodSchema", () => {
  const valid = {
    name: "  Kanelbulle ",
    date: "2026-11-17",
    meal: "mellanmal",
    unit: "portion",
    amount: "1",
    kcal: "300",
    protein: "5",
    carbs: "",
    fat: "12,5",
  };

  it("trimmar namnet och gör tomma värden till 0", () => {
    expect(logCustomFoodSchema.parse(valid)).toMatchObject({
      name: "Kanelbulle",
      kcal: 300,
      carbs: 0,
      fat: 12.5,
    });
  });

  it("godtar en giltig streckkod och stoppar en felaktig", () => {
    expect(
      logCustomFoodSchema.safeParse({ ...valid, barcode: "7310865004703" })
        .success,
    ).toBe(true);
    expect(
      logCustomFoodSchema.safeParse({ ...valid, barcode: "7310865004704" })
        .success,
    ).toBe(false);
  });

  it("stoppar orimliga värden per 100 g", () => {
    const per100 = { ...valid, unit: "g", amount: "100" };
    expect(
      logCustomFoodSchema.safeParse({ ...per100, kcal: "1200" }).success,
    ).toBe(false);
    expect(
      logCustomFoodSchema.safeParse({
        ...per100,
        protein: "60",
        carbs: "30",
        fat: "20",
      }).success,
    ).toBe(false);
  });

  it("stoppar fler än 20 portioner men inte 500 g", () => {
    expect(
      logCustomFoodSchema.safeParse({ ...valid, amount: "25" }).success,
    ).toBe(false);
    expect(
      logCustomFoodSchema.safeParse({
        ...valid,
        unit: "g",
        kcal: "250",
        amount: "500",
      }).success,
    ).toBe(true);
  });

  it("kräver ett namn", () => {
    expect(
      logCustomFoodSchema.safeParse({ ...valid, name: "  " }).success,
    ).toBe(false);
  });
});

describe("setKcalGoalSchema", () => {
  it("tomt fält = inget mål", () => {
    expect(setKcalGoalSchema.parse({ kcalGoal: "" }).kcalGoal).toBeNull();
  });

  it("tar ett heltal inom gränserna", () => {
    expect(setKcalGoalSchema.parse({ kcalGoal: "1800" }).kcalGoal).toBe(1800);
    expect(setKcalGoalSchema.safeParse({ kcalGoal: "0" }).success).toBe(false);
    expect(setKcalGoalSchema.safeParse({ kcalGoal: "20000" }).success).toBe(
      false,
    );
    expect(setKcalGoalSchema.safeParse({ kcalGoal: "1800,5" }).success).toBe(
      false,
    );
  });
});

describe("barcodeSchema", () => {
  it("tar bort mellanslag innan kontrollen", () => {
    expect(barcodeSchema.parse("731 0865 004703")).toBe("7310865004703");
  });
});

describe("foodSearchSchema", () => {
  it("ger tom sökning för för korta, för långa och saknade värden", () => {
    expect(foodSearchSchema.parse(" mjölk ")).toBe("mjölk");
    expect(foodSearchSchema.parse("m")).toBe("");
    expect(foodSearchSchema.parse("x".repeat(61))).toBe("");
    expect(foodSearchSchema.parse(undefined)).toBe("");
    expect(foodSearchSchema.parse(["a", "b"])).toBe("");
  });
});
