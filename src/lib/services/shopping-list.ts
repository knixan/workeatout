import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { scaleRecipe } from "@/lib/rules/portion";
import {
  buildShoppingList,
  type ShoppingList,
} from "@/lib/rules/shopping-list";
import { Unit } from "@/lib/schemas/ingredient";
import type { ShoppingListError } from "@/lib/schemas/shopping-list";

// Inköpslistan räknas fram ur menyn varje gång (buildShoppingList) – den
// lagras inte. Det enda som sparas är användarens val per ingrediens i
// ShoppingItemState. Varje funktion tar userId (från sessionen) och hittar
// menyn på det – ett ingrediens-id från klienten kan bara ändra användarens
// egen lista. Listan visar vad användaren äter: den loggas inte.
// Mängderna gäller menyns portionsnivå: varje recept skalas (scaleRecipe)
// innan raderna summeras – samma mängder som på receptsidan.

export type ShoppingListResult =
  { ok: true } | { ok: false; error: ShoppingListError };

/**
 * Användarens inköpslista. Ingen meny = tom lista. En läsning skapar aldrig
 * menyn eller några val.
 */
export async function getShoppingList(userId: string): Promise<ShoppingList> {
  const plan = await prisma.mealPlan.findUnique({
    where: { userId },
    select: {
      portionLevel: true,
      // Rader utanför menyns dagar finns inte – setDayCount tar bort dem.
      entries: {
        select: {
          recipe: {
            select: {
              id: true,
              title: true,
              published: true,
              kcal: true,
              protein: true,
              carbs: true,
              fat: true,
              ingredients: {
                select: {
                  amount: true,
                  ingredient: {
                    select: {
                      id: true,
                      name: true,
                      unit: true,
                      category: true,
                      isStaple: true,
                      portionRole: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
      itemStates: {
        select: {
          ingredientId: true,
          picked: true,
          atHome: true,
          customAmount: true,
        },
      },
    },
  });

  if (!plan) {
    return buildShoppingList([], []);
  }

  return buildShoppingList(
    plan.entries.map(({ recipe }) => {
      const scaled = scaleRecipe(
        {
          kcal: recipe.kcal,
          protein: recipe.protein,
          carbs: recipe.carbs,
          fat: recipe.fat,
          ingredients: recipe.ingredients.map(({ amount, ingredient }) => ({
            ingredientId: ingredient.id,
            name: ingredient.name,
            unit: ingredient.unit,
            category: ingredient.category,
            isStaple: ingredient.isStaple,
            portionRole: ingredient.portionRole,
            amount: amount === null ? null : amount.toString(),
          })),
        },
        plan.portionLevel,
      );
      return {
        recipe: {
          id: recipe.id,
          title: recipe.title,
          published: recipe.published,
          ingredients: scaled.ingredients,
        },
      };
    }),
    plan.itemStates.map((state) => ({
      ...state,
      customAmount:
        state.customAmount === null ? null : state.customAmount.toString(),
    })),
  );
}

/**
 * Användarens meny – om ingrediensen finns i listan: i ett publicerat recept
 * i menyn och inte en basvara. Annars null. Hindrar val för varor som inte
 * syns (t.ex. om menyn ändrats i en annan flik).
 */
async function findPlanWithItem(userId: string, ingredientId: string) {
  return prisma.mealPlan.findFirst({
    where: {
      userId,
      entries: {
        some: {
          recipe: {
            published: true,
            ingredients: {
              some: { ingredientId, ingredient: { isStaple: false } },
            },
          },
        },
      },
    },
    select: { id: true },
  });
}

type ItemStatePatch = {
  picked?: boolean;
  atHome?: boolean;
  /** Null = tillbaka till den beräknade mängden. */
  customAmount?: string | null;
};

/** Sparar ett val för en rad. Raden skapas första gången något väljs. */
async function saveItemState(
  userId: string,
  ingredientId: string,
  patch: ItemStatePatch,
): Promise<ShoppingListResult> {
  const plan = await findPlanWithItem(userId, ingredientId);
  if (!plan) {
    return { ok: false, error: "notInList" };
  }
  try {
    await prisma.shoppingItemState.upsert({
      where: {
        mealPlanId_ingredientId: { mealPlanId: plan.id, ingredientId },
      },
      create: { mealPlanId: plan.id, ingredientId, ...patch },
      update: patch,
    });
  } catch (error) {
    // Främmande nyckel: menyn eller ingrediensen försvann under tiden.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return { ok: false, error: "notInList" };
    }
    throw error;
  }
  return { ok: true };
}

/** Bocka av (plockad) eller ångra. */
export async function setItemPicked(
  userId: string,
  ingredientId: string,
  picked: boolean,
): Promise<ShoppingListResult> {
  return saveItemState(userId, ingredientId, { picked });
}

/** Har hemma – raden räknas som klar utan att handlas. */
export async function setItemAtHome(
  userId: string,
  ingredientId: string,
  atHome: boolean,
): Promise<ShoppingListResult> {
  return saveItemState(userId, ingredientId, { atHome });
}

/**
 * Egen mängd i ingrediensens enhet, eller null = den beräknade. En vara efter
 * smak har ingen mängd.
 */
export async function setItemAmount(
  userId: string,
  ingredientId: string,
  amount: string | null,
): Promise<ShoppingListResult> {
  if (amount !== null) {
    const ingredient = await prisma.ingredient.findUnique({
      where: { id: ingredientId },
      select: { unit: true },
    });
    if (!ingredient) {
      return { ok: false, error: "notInList" };
    }
    if (ingredient.unit === Unit.efter_smak) {
      return { ok: false, error: "noAmount" };
    }
  }
  return saveItemState(userId, ingredientId, { customAmount: amount });
}

/**
 * Nollställer bockarna: inget är plockat eller hemma längre. Egna mängder
 * ligger kvar. (Börja om i veckan nollställer allt.)
 */
export async function resetShoppingList(userId: string): Promise<void> {
  await prisma.shoppingItemState.updateMany({
    where: { mealPlan: { userId } },
    data: { picked: false, atHome: false },
  });
}
