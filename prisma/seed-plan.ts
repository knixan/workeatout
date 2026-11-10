// Vad seed ska göra, räknat ur seed-datan och det som redan finns i databasen.
// Ren funktion (ingen databas) – seed.ts hämtar läget och utför planen.
//
// Seed skapar bara det som saknas och ändrar aldrig befintliga rader. Då kan
// den köras flera gånger utan att skriva över det admin har ändrat.
import type { Unit } from "../src/generated/prisma/enums";
import type { SeedIngredient } from "./seed-data/ingredients";
import type { SeedRecipe } from "./seed-data/recipes";

export type ExistingContent = {
  /** Ingrediensernas enhet per namn. */
  ingredientUnits: ReadonlyMap<string, Unit>;
  recipeSlugs: ReadonlySet<string>;
};

export type UnitConflict = {
  name: string;
  seedUnit: Unit;
  databaseUnit: Unit;
};

export type SeedPlan = {
  ingredientsToCreate: (SeedIngredient & { name: string })[];
  recipesToCreate: SeedRecipe[];
  /** Slugs för recept som redan finns och lämnas orörda. */
  skippedRecipes: string[];
  /**
   * Ingredienser som finns med en annan enhet än i seed-datan och används av
   * ett recept som ska skapas. Mängderna skulle då betyda fel sak (35 "dl"
   * havregryn), så inget får skapas förrän konflikten är löst.
   */
  unitConflicts: UnitConflict[];
};

export function planSeed(
  seed: {
    ingredients: Readonly<Record<string, SeedIngredient>>;
    recipes: readonly SeedRecipe[];
  },
  existing: ExistingContent,
): SeedPlan {
  const ingredientsToCreate = Object.entries(seed.ingredients)
    .filter(([name]) => !existing.ingredientUnits.has(name))
    .map(([name, ingredient]) => ({ name, ...ingredient }));

  const recipesToCreate = seed.recipes.filter(
    (recipe) => !existing.recipeSlugs.has(recipe.slug),
  );
  const skippedRecipes = seed.recipes
    .filter((recipe) => existing.recipeSlugs.has(recipe.slug))
    .map((recipe) => recipe.slug);

  const usedNames = new Set(
    recipesToCreate.flatMap((recipe) =>
      recipe.ingredients.map(([name]) => name),
    ),
  );
  const unitConflicts: UnitConflict[] = [];
  for (const name of usedNames) {
    const databaseUnit = existing.ingredientUnits.get(name);
    const seedUnit = seed.ingredients[name]?.unit;
    if (databaseUnit && seedUnit && databaseUnit !== seedUnit) {
      unitConflicts.push({ name, seedUnit, databaseUnit });
    }
  }

  return {
    ingredientsToCreate,
    recipesToCreate,
    skippedRecipes,
    unitConflicts,
  };
}
