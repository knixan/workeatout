// Seed-datan ska klara samma validering som admins formulär, så att det som
// seedas är sådant som appen själv hade godkänt.
import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { slugify } from "@/lib/rules/slug";
import {
  checkAmountForUnit,
  ingredientSchema,
  normalizeIngredientName,
} from "@/lib/schemas/ingredient";
import { recipeSchema } from "@/lib/schemas/recipe";

import { SEED_INGREDIENTS, type SeedIngredientName } from "./ingredients";
import { COLD_SAUCES } from "./cold-sauces";
import { EXTRA_RECIPES } from "./extra-recipes";
import { MORE_RECIPES } from "./more-recipes";
import { SEED_RECIPES, V1_RECIPES } from "./recipes";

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

describe("seed: roller vid större portioner", () => {
  // Migreringen satte rollerna på ingredienser som redan fanns. Listorna där
  // ska vara samma som i seed-datan, så att nya och gamla databaser blir lika.
  const migration = readFileSync(
    path.join(
      process.cwd(),
      "prisma/migrations/20261112120000_portioner/migration.sql",
    ),
    "utf8",
  );

  function namesInMigration(role: string): string[] {
    const start = migration.indexOf(`SET "portionRole" = '${role}'`);
    const list = migration.slice(start, migration.indexOf(");", start));
    return [...list.matchAll(/'([^']+)'/g)]
      .map((match) => match[1])
      .filter((name) => name !== role)
      .sort();
  }

  function namesInSeed(role: string): string[] {
    return ingredientEntries
      .filter(
        ([, data]) =>
          ("portionRole" in data ? data.portionRole : "fast") === role,
      )
      .map(([name]) => name)
      .sort();
  }

  // Ingredienser som lades till efter migreringen får rollen när seed skapar
  // dem. De står inte i migreringen.
  const ADDED_AFTER_MIGRATION = new Set([
    "surdegsbröd",
    "bulgur",
    "couscous",
    "fläskytterfilé",
    "kassler",
    "ryggbiff",
    "fullkornspasta",
  ]);

  it.each(["kolhydrat", "protein"])(
    "%s: samma ingredienser i seed-datan och migreringen",
    (role) => {
      expect(namesInSeed(role).length).toBeGreaterThan(0);
      expect(namesInMigration(role)).toEqual(
        namesInSeed(role).filter((name) => !ADDED_AFTER_MIGRATION.has(name)),
      );
    },
  );
});

describe("seed: recepten", () => {
  it("alla 47 recept från v1 finns med", () => {
    expect(V1_RECIPES).toHaveLength(47);
    expect(SEED_RECIPES.slice(0, 47)).toEqual(V1_RECIPES);
  });

  it("titlarna är unika, så att inga två recept ser likadana ut i listan", () => {
    const titles = SEED_RECIPES.map((recipe) => recipe.title.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("de kalla såserna är egna recept och bara de", () => {
    expect(COLD_SAUCES.length).toBeGreaterThan(0);
    expect(COLD_SAUCES.every((sauce) => sauce.meal === "kall_sas")).toBe(true);
    expect(
      [...V1_RECIPES, ...MORE_RECIPES, ...EXTRA_RECIPES].some(
        (r) => r.meal === "kall_sas",
      ),
    ).toBe(false);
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
