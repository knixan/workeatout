// Ingredienslistan i admin: grupperad per kategori, i samma ordning som
// inköpslistan. Ren funktion – ingen databas.
import {
  INGREDIENT_CATEGORIES,
  type IngredientCategory,
} from "@/lib/schemas/ingredient";

export type CategoryGroup<T> = {
  category: IngredientCategory;
  ingredients: T[];
};

/** Svensk ordning, så att Å, Ä och Ö hamnar sist – databasens sortering kan vara engelsk. */
const byName = new Intl.Collator("sv-SE").compare;

/**
 * Delar upp ingredienserna per kategori, i inköpslistans ordning (frukt &
 * grönt först), och sorterar på namn i varje grupp. Tomma kategorier tas inte med.
 */
export function groupIngredientsByCategory<
  T extends { name: string; category: IngredientCategory },
>(ingredients: T[]): CategoryGroup<T>[] {
  return INGREDIENT_CATEGORIES.map((category) => ({
    category,
    ingredients: ingredients
      .filter((ingredient) => ingredient.category === category)
      .sort((a, b) => byName(a.name, b.name)),
  })).filter((group) => group.ingredients.length > 0);
}

/**
 * Enheten är låst när ingrediensen används i ett recept: recepten anger
 * mängden i den enheten, och inköpslistan summerar utan omräkning.
 * Servicen kontrollerar samma sak i databasen när den sparar.
 */
export function isUnitLocked(recipeCount: number): boolean {
  return recipeCount > 0;
}
