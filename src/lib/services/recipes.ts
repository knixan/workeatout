import "server-only";
import { cache } from "react";

import { prisma } from "@/lib/prisma";
import {
  dayKcalSpan,
  mealKcalSpans,
  type DayKcalSpan,
  type MealKcalSpans,
} from "@/lib/rules/day-kcal";
import { scaleRecipe, scaledKcal } from "@/lib/rules/portion";
import type { PortionRole, Unit } from "@/lib/schemas/ingredient";
import { PortionLevel } from "@/lib/schemas/portion";
import { MEALS, SLUG_PATTERN, type Meal } from "@/lib/schemas/recipe";

// Recepten för besökare och medlemmar. Recept är gemensamt innehåll, inte
// användardata – därför tar funktionerna inget userId. Bara publicerade recept
// visas: ett avpublicerat recept finns inte här, inte heller via sin adress.
// Med en portionsnivå (medlemmens val, #69) är mängder och näringsvärden
// omräknade – utan gäller standard, som recepten är sparade.

/** Det receptkortet visar. */
export type RecipeSummary = {
  id: string;
  slug: string;
  title: string;
  meal: Meal;
  prepTimeMinutes: number;
  imageUrl: string | null;
  kcal: number;
};

export type RecipeIngredientRow = {
  name: string;
  unit: Unit;
  portionRole: PortionRole;
  /** Med punkt ("1.5"), så att inga decimaler tappas. Null för efter smak. */
  amount: string | null;
  note: string | null;
};

/** Receptkortet i listan på /recept, med ingredienserna för sökningen. */
export type RecipeListItem = RecipeSummary & { ingredientNames: string[] };

/** Det receptsidan visar. */
export type RecipeDetail = RecipeSummary & {
  instructions: string;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: RecipeIngredientRow[];
};

const summarySelect = {
  id: true,
  slug: true,
  title: true,
  meal: true,
  prepTimeMinutes: true,
  image: { select: { url: true } },
  kcal: true,
} as const;

/** Bildens URL ur relationen till Upload – komponenterna behöver bara adressen. */
function withImageUrl<T extends { image: { url: string } | null }>({
  image,
  ...recipe
}: T): Omit<T, "image"> & { imageUrl: string | null } {
  return { ...recipe, imageUrl: image?.url ?? null };
}

/** Svensk ordning, så att Å, Ä och Ö hamnar sist – databasens sortering kan vara engelsk. */
const byTitle = new Intl.Collator("sv-SE").compare;

/**
 * Publicerade recept, i dagens ordning (frukost först) och sedan på titel.
 * Med `meal` bara recepten för den måltiden. kcal gäller `level`.
 */
export async function listPublishedRecipes(
  meal?: Meal,
  level: PortionLevel = PortionLevel.standard,
): Promise<RecipeListItem[]> {
  const recipes = await prisma.recipe.findMany({
    where: { published: true, meal },
    select: {
      ...summarySelect,
      protein: true,
      carbs: true,
      fat: true,
      ingredients: {
        select: { ingredient: { select: { name: true, portionRole: true } } },
      },
    },
  });

  return recipes
    .map(({ protein, carbs, fat, ingredients, ...recipe }) =>
      withImageUrl({
        ...recipe,
        ingredientNames: ingredients.map((row) => row.ingredient.name),
        kcal: scaledKcal(
          { kcal: recipe.kcal, protein, carbs, fat },
          ingredients.map((row) => row.ingredient.portionRole),
          level,
        ),
      }),
    )
    .sort(
      (a, b) =>
        MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal) ||
        byTitle(a.title, b.title),
    );
}

/** Adress och senaste ändring för varje publicerat recept (sitemapen). */
export async function listPublishedRecipeSlugs(): Promise<
  { slug: string; updatedAt: Date; imageUrl: string | null }[]
> {
  const recipes = await prisma.recipe.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true, image: { select: { url: true } } },
    orderBy: { slug: "asc" },
  });
  return recipes.map(withImageUrl);
}

/**
 * Snitt och spann i kcal för en hel dag med de publicerade recepten (guiden
 * "Så använder du recepten"). Null om någon måltid saknar recept.
 */
export async function getDayKcalSpan(): Promise<DayKcalSpan | null> {
  const recipes = await prisma.recipe.findMany({
    where: { published: true },
    select: { meal: true, kcal: true },
  });
  return dayKcalSpan(recipes);
}

/**
 * Kcal-spannet per måltid bland de publicerade recepten, för riktlinjen i
 * admins receptformulär (#67). `excludeRecipeId`: receptet som ändras räknas
 * inte med, annars flyttar ett avvikande recept gränsen och varnar aldrig.
 */
export async function getMealKcalSpans(
  excludeRecipeId?: string,
): Promise<MealKcalSpans> {
  const recipes = await prisma.recipe.findMany({
    where: {
      published: true,
      ...(excludeRecipeId && { id: { not: excludeRecipeId } }),
    },
    select: { meal: true, kcal: true },
  });
  return mealKcalSpans(recipes);
}

/**
 * Ett publicerat recept med ingredienser för `level`, eller null. `cache` gör
 * att sidan och dess metadata bara frågar databasen en gång per anrop.
 */
export const getPublishedRecipe = cache(
  async (
    slug: string,
    level: PortionLevel = PortionLevel.standard,
  ): Promise<RecipeDetail | null> => {
    // Adressen kommer från URL:en – en ogiltig slug kan inte finnas i databasen.
    if (!SLUG_PATTERN.test(slug)) {
      return null;
    }

    const recipe = await prisma.recipe.findFirst({
      where: { slug, published: true },
      select: {
        ...summarySelect,
        instructions: true,
        protein: true,
        carbs: true,
        fat: true,
        ingredients: {
          orderBy: { position: "asc" },
          select: {
            amount: true,
            note: true,
            ingredient: {
              select: { name: true, unit: true, portionRole: true },
            },
          },
        },
      },
    });

    if (!recipe) {
      return null;
    }

    const detail: RecipeDetail = {
      ...withImageUrl(recipe),
      // Decimal går inte att skicka till klientkomponenter – en sträng gör det.
      ingredients: recipe.ingredients.map(({ amount, note, ingredient }) => ({
        name: ingredient.name,
        unit: ingredient.unit,
        portionRole: ingredient.portionRole,
        amount: amount === null ? null : amount.toString(),
        note,
      })),
    };
    return scaleRecipe(detail, level);
  },
);
