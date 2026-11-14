import { describe, expect, it } from "vitest";

import {
  matchesRecipeSearch,
  normalizeSearch,
  searchRecipes,
} from "@/lib/rules/recipe-search";

const recept = [
  {
    title: "Kycklingwok med ris",
    ingredientNames: ["kycklingfilé", "jasminris", "broccoli"],
  },
  { title: "Overnight oats", ingredientNames: ["havregryn", "mjölk", "banan"] },
  { title: "Äggröra på rågbröd", ingredientNames: ["ägg", "rågbröd"] },
];

const titlar = (rows: { title: string }[]) => rows.map((row) => row.title);

describe("normalizeSearch", () => {
  it("gör gemener och tar bort extra mellanslag", () => {
    expect(normalizeSearch("  Kyckling   WOK ")).toBe("kyckling wok");
  });
});

describe("matchesRecipeSearch", () => {
  it("tom sökning matchar alla", () => {
    expect(matchesRecipeSearch(recept[0], "")).toBe(true);
    expect(matchesRecipeSearch(recept[0], "   ")).toBe(true);
  });

  it("hittar på titeln oavsett stora och små bokstäver", () => {
    expect(matchesRecipeSearch(recept[0], "KYCKLINGWOK")).toBe(true);
  });

  it("hittar på en ingrediens som inte står i titeln", () => {
    expect(matchesRecipeSearch(recept[1], "banan")).toBe(true);
  });

  it("hittar delar av ord", () => {
    expect(matchesRecipeSearch(recept[0], "kyckl")).toBe(true);
  });

  it("kräver att varje ord finns någonstans", () => {
    expect(matchesRecipeSearch(recept[0], "kyckling broccoli")).toBe(true);
    expect(matchesRecipeSearch(recept[0], "kyckling banan")).toBe(false);
  });

  it("klarar å, ä och ö", () => {
    expect(matchesRecipeSearch(recept[2], "ÄGG")).toBe(true);
    expect(matchesRecipeSearch(recept[2], "rågbr")).toBe(true);
  });
});

describe("searchRecipes", () => {
  it("behåller ordningen", () => {
    expect(titlar(searchRecipes(recept, "r"))).toEqual([
      "Kycklingwok med ris",
      "Overnight oats",
      "Äggröra på rågbröd",
    ]);
  });

  it("ger en tom lista när inget matchar", () => {
    expect(searchRecipes(recept, "lax")).toEqual([]);
  });
});
