// Seed-datan ska klara samma validering som admins formulär, så att det som
// seedas är sådant som appen själv hade godkänt.
import { describe, expect, it } from "vitest";

import { slugify } from "@/lib/rules/slug";
import {
  checkAmountForUnit,
  ingredientSchema,
  normalizeIngredientName,
} from "@/lib/schemas/ingredient";
import { recipeSchema } from "@/lib/schemas/recipe";

import { SEED_INGREDIENTS, type SeedIngredientName } from "./ingredients";
import { SEED_RECIPES } from "./recipes";

const ingredientEntries = Object.entries(SEED_INGREDIENTS) as [
  SeedIngredientName,
  (typeof SEED_INGREDIENTS)[SeedIngredientName],
][];

describe("seed: ingredienskatalogen", () => {
  it.each(ingredientEntries)("%s klarar ingredientSchema", (name, data) => {
    const result = ingredientSchema.safeParse({ name, ...data });
    expect(result.success).toBe(true);
  });

  it("namnen är redan normaliserade", () => {
    for (const [name] of ingredientEntries) {
      expect(normalizeIngredientName(name)).toBe(name);
    }
  });

  it("varje ingrediens används i minst ett recept", () => {
    const used = new Set(
      SEED_RECIPES.flatMap((recipe) =>
        recipe.ingredients.map(([name]) => name),
      ),
    );
    const unused = ingredientEntries
      .map(([name]) => name)
      .filter((name) => !used.has(name));
    expect(unused).toEqual([]);
  });
});

describe("seed: recepten", () => {
  it("alla 47 recept från v1 finns med", () => {
    expect(SEED_RECIPES).toHaveLength(47);
  });

  it("adresserna är unika och samma som slugify(titel), som i v1", () => {
    const slugs = SEED_RECIPES.map((recipe) => recipe.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const recipe of SEED_RECIPES) {
      expect(recipe.slug).toBe(slugify(recipe.title));
    }
  });

  it.each(SEED_RECIPES.map((recipe) => [recipe.slug, recipe] as const))(
    "%s klarar recipeSchema och enheterna",
    (_slug, recipe) => {
      const result = recipeSchema.safeParse({
        ...recipe,
        ingredients: recipe.ingredients.map(([name, amount, note]) => ({
          ingredientId: name,
          amount: amount === null ? "" : String(amount),
          note: note ?? "",
        })),
      });
      expect(result.error?.issues ?? []).toEqual([]);

      for (const row of result.data?.ingredients ?? []) {
        const unit =
          SEED_INGREDIENTS[row.ingredientId as SeedIngredientName].unit;
        expect(
          checkAmountForUnit(unit, row.amount),
          `${recipe.slug}: ${row.ingredientId}`,
        ).toBeNull();
      }
    },
  );
});
