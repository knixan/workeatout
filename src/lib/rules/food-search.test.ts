import { describe, expect, it } from "vitest";

import { matchRank, rankFoods, searchWords } from "@/lib/rules/food-search";

describe("searchWords", () => {
  it("delar upp sökningen i ord, med gemener", () => {
    expect(searchWords("  Mjölk   3%  ")).toEqual(["mjölk", "3%"]);
    expect(searchWords("   ")).toEqual([]);
  });
});

describe("matchRank", () => {
  it("rankar namn som börjar med sökningen högst", () => {
    expect(matchRank("Mjölk standard 3% fett", "mjölk")).toBe(0);
    expect(matchRank("Fil mjölk", "mjölk")).toBe(1);
    expect(matchRank("Chokladmjölk", "mjölk")).toBe(2);
  });
});

describe("rankFoods", () => {
  it("lägger det man troligen menar överst", () => {
    const foods = [
      { name: "Chokladmjölk" },
      { name: "Mjölk standard 3% fett" },
      { name: "Mjölk" },
      { name: "Havredryck typ mjölk" },
    ];
    expect(rankFoods(foods, "mjölk").map((f) => f.name)).toEqual([
      "Mjölk",
      "Mjölk standard 3% fett",
      "Havredryck typ mjölk",
      "Chokladmjölk",
    ]);
  });

  it("ändrar inte listan den får", () => {
    const foods = [{ name: "B" }, { name: "A" }];
    rankFoods(foods, "a");
    expect(foods.map((f) => f.name)).toEqual(["B", "A"]);
  });
});
