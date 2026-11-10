import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  checkAmountForUnit,
  type RecipeIngredientInput,
  type Unit,
} from "@/lib/schemas/ingredient";
import {
  MEALS,
  type AdminRecipeFilter,
  type Meal,
  type RecipeError,
  type RecipeInput,
} from "@/lib/schemas/recipe";
import { deleteUnusedUpload } from "@/lib/services/uploads";

// Recepten i admin – alla, även opublicerade. Recept är gemensamt innehåll,
// inte användardata – därför tar funktionerna inget userId. Anroparen
// kontrollerar att det är en admin (requireAdmin) innan den läser eller skriver.
//
// Admin ser bara OM ett recept finns i någon veckomeny (då kan det inte
// raderas) – aldrig i vems eller hur många. Veckomenyer är hälsodata.

export type AdminRecipe = {
  id: string;
  slug: string;
  title: string;
  meal: Meal;
  published: boolean;
  imageUrl: string | null;
};

export type AdminRecipeIngredient = {
  ingredientId: string;
  name: string;
  unit: Unit;
  /** Med punkt ("1.5"). Null för efter smak. */
  amount: string | null;
  note: string | null;
};

/** Det formuläret för att ändra ett recept behöver. */
export type AdminRecipeDetail = AdminRecipe & {
  prepTimeMinutes: number;
  instructions: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: AdminRecipeIngredient[];
  /** Receptet finns i minst en veckomeny – kan avpubliceras men inte raderas. */
  inMenu: boolean;
};

export type RecipeWriteResult =
  | { ok: true; id: string }
  | { ok: false; error: RecipeError }
  /** Mängden passar inte ingrediensens enhet – `message` säger varför. */
  | {
      ok: false;
      error: "invalidAmount";
      ingredientName: string;
      message: string;
    };

export type RecipeChangeResult =
  { ok: true } | { ok: false; error: RecipeError };

const byTitle = new Intl.Collator("sv-SE").compare;

/**
 * Recepten, i dagens ordning (frukost först) och sedan på titel. Filtret
 * kommer från adressen (adminRecipeFilterSchema): sökning i titeln, måltid
 * och publicerat/opublicerat.
 */
export async function listAdminRecipes(
  filter: AdminRecipeFilter = {},
): Promise<AdminRecipe[]> {
  const { search, meal, status } = filter;

  const recipes = await prisma.recipe.findMany({
    where: {
      title: search ? { contains: search, mode: "insensitive" } : undefined,
      meal,
      published: status === undefined ? undefined : status === "publicerat",
    },
    select: {
      id: true,
      slug: true,
      title: true,
      meal: true,
      published: true,
      image: { select: { url: true } },
    },
  });

  return recipes
    .map(({ image, ...recipe }) => ({
      ...recipe,
      imageUrl: image?.url ?? null,
    }))
    .sort(
      (a, b) =>
        MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal) ||
        byTitle(a.title, b.title),
    );
}

/** Ett recept med ingredienser för formuläret, eller null. */
export async function getAdminRecipe(
  id: string,
): Promise<AdminRecipeDetail | null> {
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      title: true,
      meal: true,
      published: true,
      image: { select: { url: true } },
      prepTimeMinutes: true,
      instructions: true,
      kcal: true,
      protein: true,
      carbs: true,
      fat: true,
      ingredients: {
        orderBy: { position: "asc" },
        select: {
          amount: true,
          note: true,
          ingredient: { select: { id: true, name: true, unit: true } },
        },
      },
      // Bara om – inte vems. take: 1 räcker för att veta.
      mealPlanEntries: { select: { id: true }, take: 1 },
    },
  });

  if (!recipe) {
    return null;
  }

  const { image, ingredients, mealPlanEntries, ...rest } = recipe;
  return {
    ...rest,
    imageUrl: image?.url ?? null,
    // Decimal går inte att skicka till klientkomponenter – en sträng gör det.
    ingredients: ingredients.map(({ amount, note, ingredient }) => ({
      ingredientId: ingredient.id,
      name: ingredient.name,
      unit: ingredient.unit,
      amount: amount === null ? null : amount.toString(),
      note,
    })),
    inMenu: mealPlanEntries.length > 0,
  };
}

/**
 * Kontrollerar att ingredienserna finns och att mängderna passar deras
 * enheter (efter smak = ingen mängd). Enheten finns bara i databasen, så det
 * går inte att göra i zod-schemat. Ger raderna att spara, med position.
 */
async function toIngredientRows(
  rows: RecipeIngredientInput[],
): Promise<
  | { ok: true; rows: Prisma.RecipeIngredientCreateManyRecipeInput[] }
  | Exclude<RecipeWriteResult, { ok: true }>
> {
  const ingredients = await prisma.ingredient.findMany({
    where: { id: { in: rows.map((row) => row.ingredientId) } },
    select: { id: true, name: true, unit: true },
  });
  const byId = new Map(
    ingredients.map((ingredient) => [ingredient.id, ingredient]),
  );

  const result: Prisma.RecipeIngredientCreateManyRecipeInput[] = [];
  for (const [position, row] of rows.entries()) {
    const ingredient = byId.get(row.ingredientId);
    if (!ingredient) {
      return { ok: false, error: "ingredientNotFound" };
    }
    const message = checkAmountForUnit(ingredient.unit, row.amount);
    if (message) {
      return {
        ok: false,
        error: "invalidAmount",
        ingredientName: ingredient.name,
        message,
      };
    }
    result.push({
      ingredientId: row.ingredientId,
      amount: row.amount,
      note: row.note,
      position,
    });
  }
  return { ok: true, rows: result };
}

/** Översätter databasens fel till sådant admin kan åtgärda. Annars kastas felet vidare. */
function toRecipeError(error: unknown): RecipeError {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Unik: adressen (slug) används redan.
    if (error.code === "P2002") {
      return "slugTaken";
    }
    // Främmande nyckel: en ingrediens finns inte (längre).
    if (error.code === "P2003") {
      return "ingredientNotFound";
    }
  }
  throw error;
}

/** Receptets egna kolumner – ingredienserna sparas i en egen tabell. */
function recipeColumns(input: Omit<RecipeInput, "published">) {
  return {
    title: input.title,
    slug: input.slug,
    meal: input.meal,
    prepTimeMinutes: input.prepTimeMinutes,
    instructions: input.instructions,
    kcal: input.kcal,
    protein: input.protein,
    carbs: input.carbs,
    fat: input.fat,
  };
}

/**
 * Skapar ett recept med ingredienser. Bilden läggs till efteråt, när
 * receptet finns (setRecipeImage) – då blir ingen uppladdad fil kvar utan
 * recept om admin avbryter.
 */
export async function createRecipe(
  input: RecipeInput,
): Promise<RecipeWriteResult> {
  const checked = await toIngredientRows(input.ingredients);
  if (!checked.ok) {
    return checked;
  }

  try {
    const recipe = await prisma.recipe.create({
      data: {
        ...recipeColumns(input),
        published: input.published,
        ingredients: { createMany: { data: checked.rows } },
      },
      select: { id: true },
    });
    return { ok: true, id: recipe.id };
  } catch (error) {
    return { ok: false, error: toRecipeError(error) };
  }
}

/**
 * Ändrar ett recept och byter alla dess ingrediensrader – i en transaktion,
 * så att receptet aldrig sparas halvt. Publiceringen ändras inte här
 * (setRecipePublished).
 */
export async function updateRecipe(
  id: string,
  input: Omit<RecipeInput, "published">,
): Promise<RecipeWriteResult> {
  const checked = await toIngredientRows(input.ingredients);
  if (!checked.ok) {
    return checked;
  }

  try {
    const found = await prisma.$transaction(async (tx) => {
      const { count } = await tx.recipe.updateMany({
        where: { id },
        data: recipeColumns(input),
      });
      if (count === 0) {
        return false;
      }
      await tx.recipeIngredient.deleteMany({ where: { recipeId: id } });
      await tx.recipeIngredient.createMany({
        data: checked.rows.map((row) => ({ ...row, recipeId: id })),
      });
      return true;
    });
    return found ? { ok: true, id } : { ok: false, error: "notFound" };
  } catch (error) {
    return { ok: false, error: toRecipeError(error) };
  }
}

/** Publicerar eller avpublicerar. Ett avpublicerat recept ligger kvar i menyerna. */
export async function setRecipePublished(
  id: string,
  published: boolean,
): Promise<RecipeChangeResult> {
  const { count } = await prisma.recipe.updateMany({
    where: { id },
    data: { published },
  });
  return count === 1 ? { ok: true } : { ok: false, error: "notFound" };
}

/**
 * Raderar ett recept som inte finns i någon veckomeny, och dess bild.
 * Villkoret ligger i själva DELETE-frågan, och den främmande nyckeln
 * (Restrict) stoppar ett recept som hamnar i en meny samtidigt.
 */
export async function deleteRecipe(id: string): Promise<RecipeChangeResult> {
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    select: { imageKey: true },
  });
  if (!recipe) {
    return { ok: false, error: "notFound" };
  }

  let deleted: number;
  try {
    ({ count: deleted } = await prisma.recipe.deleteMany({
      where: { id, mealPlanEntries: { none: {} } },
    }));
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return { ok: false, error: "inMenu" };
    }
    throw error;
  }

  if (deleted === 0) {
    // Antingen finns receptet i en meny, eller så har någon hunnit radera det.
    const exists = await prisma.recipe.findUnique({
      where: { id },
      select: { id: true },
    });
    return { ok: false, error: exists ? "inMenu" : "notFound" };
  }

  // Bilden används inte längre. Kastar aldrig – receptet är redan raderat.
  if (recipe.imageKey) {
    await deleteUnusedUpload(recipe.imageKey);
  }
  return { ok: true };
}
