import { describe, expect, it } from "vitest";

import {
  editDistance,
  isSimilarName,
  matchIngredients,
} from "@/lib/rules/ingredient-match";

const ingredienser = [
  { name: "tomat" },
  { name: "krossade tomater" },
  { name: "kycklingfilé" },
  { name: "havregryn" },
  { name: "havremjölk" },
  { name: "yoghurt" },
  { name: "rödlök" },
  { name: "ägg" },
  { name: "banan" },
];

const namn = (rows: { name: string }[]) => rows.map((row) => row.name);

describe("editDistance", () => {
  it("räknar antal ändringar", () => {
    expect(editDistance("yoghurt", "yogurt")).toBe(1);
    expect(editDistance("kanel", "kanel")).toBe(0);
    expect(editDistance("", "lök")).toBe(3);
    expect(editDistance("lax", "lök")).toBe(2);
  });
});

describe("isSimilarName", () => {
  it.each([
    ["tomater", "tomat"],
    ["kycklingbröst", "kycklingfilé"],
    ["bananer", "banan"],
    ["röd lök", "rödlök"],
    ["yogurt", "yoghurt"],
    ["bönor", "böna"],
    ["havregrym", "havregryn"],
  ])("%s liknar %s", (a, b) => {
    expect(isSimilarName(a, b)).toBe(true);
    expect(isSimilarName(b, a)).toBe(true);
  });

  it.each([
    ["ost", "ägg"],
    ["lax", "lök"],
    ["kanel", "tomat"],
    ["havregryn", "kycklingfilé"],
  ])("%s liknar inte %s", (a, b) => {
    expect(isSimilarName(a, b)).toBe(false);
  });

  it("jämför inte namn kortare än tre bokstäver", () => {
    expect(isSimilarName("äg", "ägg")).toBe(false);
  });
});

describe("matchIngredients", () => {
  it("visar alla i svensk ordning utan sökning", () => {
    const result = matchIngredients("  ", ingredienser);
    expect(result.exact).toBeNull();
    expect(namn(result.matches)).toEqual([
      "banan",
      "havregryn",
      "havremjölk",
      "krossade tomater",
      "kycklingfilé",
      "rödlök",
      "tomat",
      "yoghurt",
      "ägg",
    ]);
    expect(result.similar).toEqual([]);
  });

  it("hittar exakt namn oavsett versaler och mellanslag", () => {
    const result = matchIngredients(" Tomat ", ingredienser);
    expect(result.exact).toEqual({ name: "tomat" });
    expect(result.query).toBe("tomat");
    // "krossade tomater" innehåller sökningen.
    expect(namn(result.matches)).toEqual(["krossade tomater"]);
  });

  it("visar namn som börjar med sökningen före namn som bara innehåller den", () => {
    const result = matchIngredients("havre", [
      { name: "glutenfri havre" },
      ...ingredienser,
    ]);
    expect(namn(result.matches)).toEqual([
      "havregryn",
      "havremjölk",
      "glutenfri havre",
    ]);
  });

  it("visar tomat som liknande när admin skriver tomater", () => {
    const result = matchIngredients("tomater", ingredienser);
    expect(result.exact).toBeNull();
    expect(namn(result.matches)).toEqual(["krossade tomater"]);
    expect(namn(result.similar)).toEqual(["tomat"]);
  });

  it("visar kycklingfilé som liknande när admin skriver kycklingbröst", () => {
    const result = matchIngredients("kycklingbröst", ingredienser);
    expect(result.matches).toEqual([]);
    expect(namn(result.similar)).toEqual(["kycklingfilé"]);
  });

  it("visar inga liknande för en sökning på två bokstäver", () => {
    const result = matchIngredients("äp", ingredienser);
    expect(result.matches).toEqual([]);
    expect(result.similar).toEqual([]);
  });
});
