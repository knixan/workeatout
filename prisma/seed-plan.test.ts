import { describe, expect, it } from "vitest";

import { planSeed } from "./seed-plan";
import type { SeedIngredient } from "./seed-data/ingredients";
import type { SeedRecipe } from "./seed-data/recipes";

const ingredients: Record<string, SeedIngredient> = {
  havregryn: { unit: "g", category: "skafferi" },
  vatten: { unit: "dl", category: "ovrigt", isStaple: true },
  kanel: { unit: "efter_smak", category: "kryddor" },
};

function recipe(slug: string, rows: SeedRecipe["ingredients"]): SeedRecipe {
  return {
    slug,
    title: slug,
    meal: "frukost",
    prepTimeMinutes: 10,
    ingredients: rows,
    instructions: "Koka gröt.",
    kcal: 200,
    protein: 8,
    carbs: 30,
    fat: 4,
  };
}

const grot = recipe("grot", [
  ["havregryn", 35],
  ["vatten", 2],
]);
const kanelgrot = recipe("kanelgrot", [
  ["havregryn", 35],
  ["kanel", null],
]);
const seed = { ingredients, recipes: [grot, kanelgrot] };

const empty = { ingredientUnits: new Map(), recipeSlugs: new Set<string>() };

describe("planSeed", () => {
  it("skapar allt i en tom databas", () => {
    const plan = planSeed(seed, empty);
    expect(plan.ingredientsToCreate.map((i) => i.name)).toEqual([
      "havregryn",
      "vatten",
      "kanel",
    ]);
    expect(plan.recipesToCreate).toEqual([grot, kanelgrot]);
    expect(plan.skippedRecipes).toEqual([]);
    expect(plan.unitConflicts).toEqual([]);
  });

  it("tar med namn, enhet, kategori och basvara för nya ingredienser", () => {
    const plan = planSeed(seed, empty);
    expect(plan.ingredientsToCreate[1]).toEqual({
      name: "vatten",
      unit: "dl",
      category: "ovrigt",
      isStaple: true,
    });
  });

  it("skapar bara det som saknas och lämnar resten orört", () => {
    const plan = planSeed(seed, {
      ingredientUnits: new Map([["havregryn", "g"]]),
      recipeSlugs: new Set(["grot"]),
    });
    expect(plan.ingredientsToCreate.map((i) => i.name)).toEqual([
      "vatten",
      "kanel",
    ]);
    expect(plan.recipesToCreate).toEqual([kanelgrot]);
    expect(plan.skippedRecipes).toEqual(["grot"]);
  });

  it("gör ingenting när allt redan finns (går att köra igen)", () => {
    const plan = planSeed(seed, {
      ingredientUnits: new Map([
        ["havregryn", "g"],
        ["vatten", "dl"],
        ["kanel", "efter_smak"],
      ]),
      recipeSlugs: new Set(["grot", "kanelgrot"]),
    });
    expect(plan.ingredientsToCreate).toEqual([]);
    expect(plan.recipesToCreate).toEqual([]);
    expect(plan.skippedRecipes).toEqual(["grot", "kanelgrot"]);
  });

  it("hittar en ingrediens som har bytt enhet i databasen", () => {
    const plan = planSeed(seed, {
      ingredientUnits: new Map([["havregryn", "dl"]]),
      recipeSlugs: new Set<string>(),
    });
    expect(plan.unitConflicts).toEqual([
      { name: "havregryn", seedUnit: "g", databaseUnit: "dl" },
    ]);
  });

  it("bryr sig inte om annan enhet när inget nytt recept använder ingrediensen", () => {
    const plan = planSeed(seed, {
      ingredientUnits: new Map([["vatten", "st"]]),
      recipeSlugs: new Set(["grot"]),
    });
    expect(plan.unitConflicts).toEqual([]);
  });
});
