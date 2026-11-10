import { describe, expect, it } from "vitest";

import {
  MEAL_SLOTS,
  MEAL_SLOT_LABELS,
  dayCountSchema,
  dayLabel,
  mealPlanEntrySchema,
  recipeFitsSlot,
} from "@/lib/schemas/meal-plan";

describe("platser i dagens meny", () => {
  it("har sex platser i dagens ordning", () => {
    expect(MEAL_SLOTS.map((slot) => MEAL_SLOT_LABELS[slot])).toEqual([
      "Frukost",
      "Mellanmål 1",
      "Lunch",
      "Mellanmål 2",
      "Middag",
      "Kvällsmat",
    ]);
  });

  it("låter lunch och middag välja bland Lunch/Middag-recepten", () => {
    expect(recipeFitsSlot("lunch", "lunch_middag")).toBe(true);
    expect(recipeFitsSlot("middag", "lunch_middag")).toBe(true);
    expect(recipeFitsSlot("middag", "kvallsmat")).toBe(false);
  });

  it("låter båda mellanmålen välja bland Mellanmål", () => {
    expect(recipeFitsSlot("mellanmal_1", "mellanmal")).toBe(true);
    expect(recipeFitsSlot("mellanmal_2", "mellanmal")).toBe(true);
    expect(recipeFitsSlot("mellanmal_2", "frukost")).toBe(false);
  });

  it("låter frukost och kvällsmat bara välja sina egna recept", () => {
    expect(recipeFitsSlot("frukost", "frukost")).toBe(true);
    expect(recipeFitsSlot("frukost", "mellanmal")).toBe(false);
    expect(recipeFitsSlot("kvallsmat", "kvallsmat")).toBe(true);
    expect(recipeFitsSlot("kvallsmat", "lunch_middag")).toBe(false);
  });
});

describe("dagar", () => {
  it("ger veckodagen med måndag som dag 1", () => {
    expect(dayLabel(1)).toBe("Måndag");
    expect(dayLabel(7)).toBe("Söndag");
  });

  it("kastar fel för en dag utanför veckan", () => {
    expect(() => dayLabel(0)).toThrow(RangeError);
    expect(() => dayLabel(8)).toThrow(RangeError);
    expect(() => dayLabel(1.5)).toThrow(RangeError);
  });

  it("godtar 1–7 dagar i menyn, även från ett formulär", () => {
    expect(dayCountSchema.parse("5")).toBe(5);
    expect(dayCountSchema.parse(1)).toBe(1);
    expect(dayCountSchema.parse(7)).toBe(7);
  });

  it("stoppar 0, 8 och halva dagar", () => {
    for (const value of [0, 8, 2.5, "", "fem"]) {
      expect(dayCountSchema.safeParse(value).success).toBe(false);
    }
  });
});

describe("mealPlanEntrySchema", () => {
  const torsdagsmiddag = { day: "4", slot: "middag", recipeId: "recept-1" };

  it("godtar ett recept på en plats", () => {
    expect(mealPlanEntrySchema.parse(torsdagsmiddag)).toEqual({
      day: 4,
      slot: "middag",
      recipeId: "recept-1",
    });
  });

  it("stoppar en okänd plats", () => {
    const result = mealPlanEntrySchema.safeParse({
      ...torsdagsmiddag,
      slot: "lunch_middag",
    });
    expect(result.success).toBe(false);
  });

  it("stoppar en dag utanför veckan och ett tomt recept", () => {
    expect(
      mealPlanEntrySchema.safeParse({ ...torsdagsmiddag, day: "8" }).success,
    ).toBe(false);
    expect(
      mealPlanEntrySchema.safeParse({ ...torsdagsmiddag, recipeId: "" })
        .success,
    ).toBe(false);
  });
});
