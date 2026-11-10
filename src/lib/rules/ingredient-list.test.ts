import { describe, expect, it } from "vitest";

import {
  groupIngredientsByCategory,
  isUnitLocked,
} from "@/lib/rules/ingredient-list";

describe("groupIngredientsByCategory", () => {
  it("grupperar i inköpslistans ordning och sorterar på namn med å, ä, ö sist", () => {
    const groups = groupIngredientsByCategory([
      { name: "ägg", category: "mejeri_agg" },
      { name: "kvarg", category: "mejeri_agg" },
      { name: "äpple", category: "frukt_gront" },
      { name: "banan", category: "frukt_gront" },
      { name: "havregryn", category: "skafferi" },
    ]);

    expect(groups).toEqual([
      {
        category: "frukt_gront",
        ingredients: [
          { name: "banan", category: "frukt_gront" },
          { name: "äpple", category: "frukt_gront" },
        ],
      },
      {
        category: "mejeri_agg",
        ingredients: [
          { name: "kvarg", category: "mejeri_agg" },
          { name: "ägg", category: "mejeri_agg" },
        ],
      },
      {
        category: "skafferi",
        ingredients: [{ name: "havregryn", category: "skafferi" }],
      },
    ]);
  });

  it("tar inte med tomma kategorier", () => {
    expect(groupIngredientsByCategory([])).toEqual([]);
  });

  it("behåller övriga fält på ingrediensen", () => {
    const [group] = groupIngredientsByCategory([
      { id: "1", name: "vatten", category: "ovrigt", isStaple: true },
    ]);
    expect(group.ingredients[0]).toEqual({
      id: "1",
      name: "vatten",
      category: "ovrigt",
      isStaple: true,
    });
  });
});

describe("isUnitLocked", () => {
  it("låser enheten när ingrediensen används i ett recept", () => {
    expect(isUnitLocked(1)).toBe(true);
    expect(isUnitLocked(12)).toBe(true);
  });

  it("låter enheten ändras när ingen använder ingrediensen", () => {
    expect(isUnitLocked(0)).toBe(false);
  });
});
