import "server-only";

import { prisma } from "@/lib/prisma";
import { rankFoods, searchWords } from "@/lib/rules/food-search";
import { FOOD_SEARCH_LIMIT } from "@/lib/schemas/food-log";

// Livsmedlen från Livsmedelsverket (#59). Gemensamt innehåll – ingen
// användardata, därför ingen userId. Det användaren söker på sparas inte.

export type FoodSearchResult = {
  id: number;
  name: string;
  /** Per 100 g. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

/** Hur många databasen ger innan sorteringen – så att de bästa kommer med. */
const CANDIDATES = 200;

/**
 * Livsmedel vars namn innehåller alla orden i sökningen, bäst match först.
 * Livsmedelsdatabasen har ca 2 600 rader – ILIKE räcker.
 */
export async function searchFoods(query: string): Promise<FoodSearchResult[]> {
  const words = searchWords(query);
  if (words.length === 0) {
    return [];
  }
  const foods = await prisma.food.findMany({
    where: {
      AND: words.map((word) => ({
        name: { contains: word, mode: "insensitive" as const },
      })),
    },
    take: CANDIDATES,
    select: {
      id: true,
      name: true,
      kcal: true,
      protein: true,
      carbs: true,
      fat: true,
    },
  });
  return rankFoods(foods, query).slice(0, FOOD_SEARCH_LIMIT);
}
