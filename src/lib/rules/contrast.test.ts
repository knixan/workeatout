import { describe, expect, it } from "vitest";

import { contrastRatio } from "@/lib/rules/contrast";

describe("contrastRatio", () => {
  it("ger 21 för svart mot vitt och 1 för samma färg", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#4a6e4a", "#4a6e4a")).toBe(1);
  });

  it("spelar ingen roll i vilken ordning färgerna kommer", () => {
    expect(contrastRatio("#ffffff", "#477511")).toBe(
      contrastRatio("#477511", "#ffffff"),
    );
  });

  it("räknar som WCAG (känt värde: #767676 på vitt ≈ 4,54)", () => {
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
  });

  it("stoppar färger som inte är #rrggbb", () => {
    expect(() => contrastRatio("oklch(0.5 0.1 20)", "#ffffff")).toThrow();
  });
});
