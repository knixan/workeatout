import { describe, expect, it } from "vitest";

import {
  formatAmount,
  formatIngredientLine,
  formatPrepTime,
} from "@/lib/rules/recipe-format";

describe("formatAmount", () => {
  it("skriver decimaler med komma", () => {
    expect(formatAmount("1.5", "dl")).toBe("1,5 dl");
    expect(formatAmount("0.25", "tsk")).toBe("0,25 tsk");
  });

  it("tar bort nollor som Decimal kan ge", () => {
    expect(formatAmount("35.00", "g")).toBe("35 g");
    expect(formatAmount("2.50", "st")).toBe("2,5 st");
  });

  it("ger ingen mängd för efter smak", () => {
    expect(formatAmount(null, "efter_smak")).toBeNull();
    expect(formatAmount("1", "efter_smak")).toBeNull();
  });

  it("ger ingen mängd när den saknas", () => {
    expect(formatAmount(null, "g")).toBeNull();
  });

  it("stoppar en mängd som inte är ett tal", () => {
    expect(() => formatAmount("mycket", "g")).toThrow(RangeError);
  });
});

describe("formatIngredientLine", () => {
  it("visar mängd, namn och anteckning", () => {
    expect(
      formatIngredientLine({
        name: "havregryn",
        unit: "g",
        amount: "35",
        note: "ca 1 dl",
      }),
    ).toEqual({ amount: "35 g", name: "havregryn", detail: "ca 1 dl" });
  });

  it("skriver efter smak efter namnet", () => {
    expect(
      formatIngredientLine({
        name: "kanel",
        unit: "efter_smak",
        amount: null,
        note: null,
      }),
    ).toEqual({ amount: null, name: "kanel", detail: "efter smak" });
  });

  it("slår ihop efter smak och anteckningen", () => {
    expect(
      formatIngredientLine({
        name: "chili",
        unit: "efter_smak",
        amount: null,
        note: "eller chiliflingor",
      }).detail,
    ).toBe("efter smak, eller chiliflingor");
  });

  it("har inget efter namnet när det inte finns något", () => {
    expect(
      formatIngredientLine({
        name: "ägg",
        unit: "st",
        amount: "2",
        note: null,
      }).detail,
    ).toBeNull();
  });
});

describe("formatPrepTime", () => {
  it("visar minuter under en timme", () => {
    expect(formatPrepTime(10)).toBe("10 min");
    expect(formatPrepTime(59)).toBe("59 min");
  });

  it("visar timmar och minuter från en timme", () => {
    expect(formatPrepTime(60)).toBe("1 h");
    expect(formatPrepTime(75)).toBe("1 h 15 min");
    expect(formatPrepTime(120)).toBe("2 h");
  });

  it("stoppar en tid som inte går att visa", () => {
    expect(() => formatPrepTime(0)).toThrow(RangeError);
    expect(() => formatPrepTime(2.5)).toThrow(RangeError);
  });
});
