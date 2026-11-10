import { describe, expect, it } from "vitest";

import { nutritionMidpoint } from "@/lib/rules/nutrition";

describe("nutritionMidpoint", () => {
  it("ger mittvärdet i ett intervall", () => {
    expect(nutritionMidpoint(370, 390)).toBe(380);
  });

  it("avrundar ,5 uppåt till ett heltal", () => {
    expect(nutritionMidpoint(205, 230)).toBe(218);
    expect(nutritionMidpoint(1, 2)).toBe(2);
  });

  it("ger värdet när båda ändarna är lika", () => {
    expect(nutritionMidpoint(0, 0)).toBe(0);
  });

  it("kastar fel när intervallet är baklänges", () => {
    expect(() => nutritionMidpoint(390, 370)).toThrow(RangeError);
  });
});
