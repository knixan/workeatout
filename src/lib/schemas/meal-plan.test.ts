import { describe, expect, it } from "vitest";

import {
  MEAL_SLOTS,
  MEAL_SLOT_LABELS,
  addToWeekSchema,
  dayCountSchema,
  dayLabel,
  isSauceSlot,
  mealPlanEntrySchema,
  recipeFitsSlot,
  slotsForMeal,
  setDayCountSchema,
  startOverSchema,
  weekTargetSchema,
} from "@/lib/schemas/meal-plan";

describe("platser i dagens meny", () => {
  it("har platserna i dagens ordning, med såsen direkt efter lunch och middag", () => {
    expect(MEAL_SLOTS.map((slot) => MEAL_SLOT_LABELS[slot])).toEqual([
      "Frukost",
      "Mellanmål 1",
      "Lunch",
      "Sås till lunch",
      "Mellanmål 2",
      "Middag",
      "Sås till middag",
      "Kvällsmat",
    ]);
  });

  it("låter såsplatserna bara välja bland Kalla såser", () => {
    expect(recipeFitsSlot("lunch_sas", "kall_sas")).toBe(true);
    expect(recipeFitsSlot("middag_sas", "kall_sas")).toBe(true);
    expect(recipeFitsSlot("lunch_sas", "lunch_middag")).toBe(false);
    expect(recipeFitsSlot("lunch", "kall_sas")).toBe(false);
    expect(recipeFitsSlot("frukost", "kall_sas")).toBe(false);
  });

  it("lägger en kall sås till lunch eller middag", () => {
    expect(slotsForMeal("kall_sas")).toEqual(["lunch_sas", "middag_sas"]);
    expect(MEAL_SLOTS.filter(isSauceSlot)).toEqual(["lunch_sas", "middag_sas"]);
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
  it("ger Dag 1 … Dag 7 – inga veckodagar", () => {
    expect(dayLabel(1)).toBe("Dag 1");
    expect(dayLabel(7)).toBe("Dag 7");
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

describe("slotsForMeal", () => {
  it("ger platserna receptet passar på, i dagens ordning", () => {
    expect(slotsForMeal("lunch_middag")).toEqual(["lunch", "middag"]);
    expect(slotsForMeal("mellanmal")).toEqual(["mellanmal_1", "mellanmal_2"]);
    expect(slotsForMeal("kvallsmat")).toEqual(["kvallsmat"]);
  });
});

describe("addToWeekSchema", () => {
  const frukost = { recipeId: "recept-1", slot: "frukost", days: [1, 3] };

  it("godtar en eller flera dagar", () => {
    expect(addToWeekSchema.parse(frukost)).toEqual(frukost);
    expect(addToWeekSchema.parse({ ...frukost, days: ["7"] }).days).toEqual([
      7,
    ]);
  });

  it("kräver minst en dag", () => {
    const result = addToWeekSchema.safeParse({ ...frukost, days: [] });
    expect(result.error?.issues[0].message).toBe("Välj minst en dag");
  });

  it("stoppar samma dag två gånger och dagar utanför veckan", () => {
    for (const days of [[2, 2], [0], [1, 2, 3, 4, 5, 6, 7, 8]]) {
      expect(addToWeekSchema.safeParse({ ...frukost, days }).success).toBe(
        false,
      );
    }
  });

  it("stoppar en okänd plats och ett tomt recept", () => {
    expect(
      addToWeekSchema.safeParse({ ...frukost, slot: "brunch" }).success,
    ).toBe(false);
    expect(
      addToWeekSchema.safeParse({ ...frukost, recipeId: "" }).success,
    ).toBe(false);
  });
});

describe("startOverSchema", () => {
  it("kräver ett uttryckligt val om recepten ska ligga kvar", () => {
    expect(startOverSchema.parse({ keepMenu: true })).toEqual({
      keepMenu: true,
    });
    expect(startOverSchema.safeParse({}).success).toBe(false);
    expect(startOverSchema.safeParse({ keepMenu: "ja" }).success).toBe(false);
  });
});

describe("weekTargetSchema", () => {
  it("läser dag och plats från adressen", () => {
    expect(weekTargetSchema.parse({ dag: "2", plats: "frukost" })).toEqual({
      day: 2,
      slot: "frukost",
    });
  });

  it("ger undefined när något saknas, är ogiltigt eller upprepat", () => {
    for (const params of [
      {},
      { dag: "2" },
      { dag: "9", plats: "frukost" },
      { dag: "2", plats: "brunch" },
      { dag: ["2", "3"], plats: "frukost" },
    ]) {
      expect(weekTargetSchema.parse(params)).toBeUndefined();
    }
  });
});

describe("setDayCountSchema", () => {
  it("godtar 1–7 dagar, även från en lista i formuläret", () => {
    expect(setDayCountSchema.parse({ dayCount: "5" })).toEqual({ dayCount: 5 });
  });

  it("stoppar fler än 7 dagar", () => {
    expect(setDayCountSchema.safeParse({ dayCount: 8 }).success).toBe(false);
  });
});
