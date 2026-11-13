import "server-only";
import { cache } from "react";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { scaledKcal } from "@/lib/rules/portion";
import {
  PLAN_DAYS_DEFAULT,
  recipeFitsSlot,
  type AddToWeekInput,
  type MealSlot,
  type WeekPlanError,
} from "@/lib/schemas/meal-plan";
import type { PortionLevel } from "@/lib/schemas/portion";
import type { Meal } from "@/lib/schemas/recipe";

// Veckomenyn: en per användare, ingen historik. Varje funktion tar userId
// (från sessionen) och filtrerar på det i själva frågan – ett id från
// klienten (t.ex. en rad i menyn) kan aldrig nå någon annans meny.
// Veckomenyn är hälsorelaterad: den visas bara för användaren och loggas inte.

/** Ett recept i menyn, som veckan visar det. */
export type WeekPlanEntry = {
  id: string;
  day: number;
  slot: MealSlot;
  recipe: {
    id: string;
    slug: string;
    title: string;
    meal: Meal;
    /** Receptets egen bild, annars visas måltidens (recipeImageSrc). */
    imageUrl: string | null;
    /** För menyns portionsnivå. */
    kcal: number;
    /** Avpublicerade recept ligger kvar i menyn men kan inte öppnas. */
    published: boolean;
  };
};

export type WeekPlan = {
  /** Hur många dagar användaren planerar och handlar för, 1–7. */
  dayCount: number;
  /** Portionernas storlek – kcal i menyn är omräknade efter den. */
  portionLevel: PortionLevel;
  entries: WeekPlanEntry[];
};

/** Det **Lägg i veckan** behöver: vad som redan ligger var. */
export type WeekSlots = {
  dayCount: number;
  entries: { day: number; slot: MealSlot; recipeId: string; title: string }[];
};

export type WeekPlanResult = { ok: true } | { ok: false; error: WeekPlanError };

/**
 * Användarens meny, eller null om hen inte lagt till något än. En läsning
 * skapar aldrig menyn. `cache`: layout och sida frågar bara en gång.
 */
export const getWeekPlan = cache(
  async (userId: string): Promise<WeekPlan | null> => {
    const plan = await prisma.mealPlan.findUnique({
      where: { userId },
      select: {
        dayCount: true,
        portionLevel: true,
        entries: {
          select: {
            id: true,
            day: true,
            slot: true,
            recipe: {
              select: {
                id: true,
                slug: true,
                title: true,
                meal: true,
                image: { select: { url: true } },
                kcal: true,
                protein: true,
                carbs: true,
                fat: true,
                published: true,
                ingredients: {
                  select: { ingredient: { select: { portionRole: true } } },
                },
              },
            },
          },
        },
      },
    });
    if (!plan) {
      return null;
    }

    return {
      ...plan,
      entries: plan.entries.map(({ recipe, ...entry }) => {
        const { protein, carbs, fat, ingredients, image, ...rest } = recipe;
        return {
          ...entry,
          recipe: {
            ...rest,
            imageUrl: image?.url ?? null,
            kcal: scaledKcal(
              { kcal: recipe.kcal, protein, carbs, fat },
              ingredients.map((row) => row.ingredient.portionRole),
              plan.portionLevel,
            ),
          },
        };
      }),
    };
  },
);

/** Vad som ligger var i menyn – för att kunna säga vad som byts ut. */
export async function getWeekSlots(userId: string): Promise<WeekSlots> {
  const plan = await prisma.mealPlan.findUnique({
    where: { userId },
    select: {
      dayCount: true,
      entries: {
        select: {
          day: true,
          slot: true,
          recipe: { select: { id: true, title: true } },
        },
      },
    },
  });
  return {
    dayCount: plan?.dayCount ?? PLAN_DAYS_DEFAULT,
    entries: (plan?.entries ?? []).map(({ day, slot, recipe }) => ({
      day,
      slot,
      recipeId: recipe.id,
      title: recipe.title,
    })),
  };
}

/**
 * Lägger ett publicerat recept på en plats de valda dagarna. Ligger det redan
 * ett recept där byts det ut. Menyn skapas första gången, med 7 dagar.
 */
export async function addRecipeToWeek(
  userId: string,
  input: AddToWeekInput,
): Promise<WeekPlanResult> {
  const recipe = await prisma.recipe.findFirst({
    where: { id: input.recipeId, published: true },
    select: { meal: true },
  });
  if (!recipe) {
    return { ok: false, error: "recipeNotFound" };
  }
  if (!recipeFitsSlot(input.slot, recipe.meal)) {
    return { ok: false, error: "wrongSlot" };
  }

  try {
    return await prisma.$transaction(async (tx) => {
      // Menyn hittas på userId – den kan inte vara någon annans.
      const plan = await tx.mealPlan.upsert({
        where: { userId },
        create: { userId },
        update: {},
        select: { id: true, dayCount: true },
      });
      if (input.days.some((day) => day > plan.dayCount)) {
        return { ok: false, error: "dayOutsidePlan" } as const;
      }
      for (const day of input.days) {
        await tx.mealPlanEntry.upsert({
          where: {
            mealPlanId_day_slot: { mealPlanId: plan.id, day, slot: input.slot },
          },
          create: {
            mealPlanId: plan.id,
            day,
            slot: input.slot,
            recipeId: input.recipeId,
          },
          update: { recipeId: input.recipeId },
        });
      }
      return { ok: true } as const;
    });
  } catch (error) {
    // Främmande nyckel: receptet raderades medan vi lade till det.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return { ok: false, error: "recipeNotFound" };
    }
    throw error;
  }
}

/**
 * Tar bort ett recept ur menyn. Ägarskapet ligger i DELETE-frågan: en rad i
 * någon annans meny matchar inte, och svaret blir detsamma som för en rad
 * som inte finns – det går inte att gissa sig till andras id:n.
 */
export async function removeWeekEntry(
  userId: string,
  entryId: string,
): Promise<WeekPlanResult> {
  const { count } = await prisma.mealPlanEntry.deleteMany({
    where: { id: entryId, mealPlan: { userId } },
  });
  return count === 1 ? { ok: true } : { ok: false, error: "entryNotFound" };
}

/**
 * Antal dagar i menyn. Recept på dagar som försvinner tas bort i samma
 * transaktion – menyn har aldrig recept utanför sina dagar. Menyn skapas om
 * den inte finns (man kan välja antal dagar innan man lagt till något).
 */
export async function setDayCount(
  userId: string,
  dayCount: number,
): Promise<void> {
  await prisma.$transaction([
    prisma.mealPlanEntry.deleteMany({
      where: { mealPlan: { userId }, day: { gt: dayCount } },
    }),
    prisma.mealPlan.upsert({
      where: { userId },
      create: { userId, dayCount },
      update: { dayCount },
    }),
  ]);
}

/**
 * Börjar om: inköpslistans val nollställs, och med `keepMenu: false` töms
 * också menyn. Ingen historik sparas. I en transaktion – listan och menyn
 * hänger alltid ihop. Har användaren ingen meny finns inget att nollställa.
 */
export async function startOver(
  userId: string,
  { keepMenu }: { keepMenu: boolean },
): Promise<void> {
  const mealPlan = { userId };
  await prisma.$transaction([
    prisma.shoppingItemState.deleteMany({ where: { mealPlan } }),
    ...(keepMenu
      ? []
      : [prisma.mealPlanEntry.deleteMany({ where: { mealPlan } })]),
  ]);
}
