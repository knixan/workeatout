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
import {
  deleteAbandonedUploads,
  deleteUnusedUpload,
} from "@/lib/services/uploads";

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
  /** Bildens nyckel i Upload, eller null (måltidens bild). */
  imageKey: string | null;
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
      imageKey: true,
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

/**
 * Kontrollerar bilden innan den sparas: filen ska finnas i Upload och inte
 * vara ett annat recepts bild. Databasen stoppar samma sak (främmande nyckel,
 * unik) om två admins hinner emellan – då ger toRecipeError felet.
 */
async function checkImage(
  key: string | null,
  recipeId?: string,
): Promise<RecipeError | null> {
  if (key === null) {
    return null;
  }
  const upload = await prisma.upload.findUnique({
    where: { key },
    select: { recipe: { select: { id: true } } },
  });
  if (!upload) {
    return "imageNotFound";
  }
  if (upload.recipe && upload.recipe.id !== recipeId) {
    return "imageInUse";
  }
  return null;
}

/** Gäller felet kolumnen imageKey? Prisma lägger kolumnen i meta. */
function isImageKeyError(error: Prisma.PrismaClientKnownRequestError) {
  return JSON.stringify(error.meta ?? {}).includes("imageKey");
}

/** Översätter databasens fel till sådant admin kan åtgärda. Annars kastas felet vidare. */
function toRecipeError(error: unknown): RecipeError {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Unik: bilden används redan av ett annat recept, eller adressen (slug).
    if (error.code === "P2002") {
      return isImageKeyError(error) ? "imageInUse" : "slugTaken";
    }
    // Främmande nyckel: bilden eller en ingrediens finns inte (längre).
    if (error.code === "P2003") {
      return isImageKeyError(error) ? "imageNotFound" : "ingredientNotFound";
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
    imageKey: input.imageKey,
  };
}

/**
 * Skapar ett recept med ingredienser och bild. Bilden har laddats upp i
 * formuläret innan – avbryter admin blir filen kvar utan recept tills
 * deleteAbandonedUploads städar bort den.
 */
export async function createRecipe(
  input: RecipeInput,
): Promise<RecipeWriteResult> {
  const checked = await toIngredientRows(input.ingredients);
  if (!checked.ok) {
    return checked;
  }
  const imageError = await checkImage(input.imageKey);
  if (imageError) {
    return { ok: false, error: imageError };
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
    await deleteAbandonedUploads();
    return { ok: true, id: recipe.id };
  } catch (error) {
    return { ok: false, error: toRecipeError(error) };
  }
}

/**
 * Ändrar ett recept, dess bild och alla dess ingrediensrader – i en
 * transaktion, så att receptet aldrig sparas halvt. En bild som byts ut
 * raderas efteråt. Publiceringen ändras inte här (setRecipePublished).
 */
export async function updateRecipe(
  id: string,
  input: Omit<RecipeInput, "published">,
): Promise<RecipeWriteResult> {
  const checked = await toIngredientRows(input.ingredients);
  if (!checked.ok) {
    return checked;
  }
  const imageError = await checkImage(input.imageKey, id);
  if (imageError) {
    return { ok: false, error: imageError };
  }

  let saved: { oldImageKey: string | null } | null;
  try {
    saved = await prisma.$transaction(async (tx) => {
      const recipe = await tx.recipe.findUnique({
        where: { id },
        select: { imageKey: true },
      });
      if (!recipe) {
        return null;
      }
      // Villkoret på den gamla bilden ligger i UPDATE-frågan: har någon annan
      // hunnit byta bild raderas aldrig deras nya bild av misstag.
      const { count } = await tx.recipe.updateMany({
        where: { id, imageKey: recipe.imageKey },
        data: recipeColumns(input),
      });
      if (count === 0) {
        return null;
      }
      await tx.recipeIngredient.deleteMany({ where: { recipeId: id } });
      await tx.recipeIngredient.createMany({
        data: checked.rows.map((row) => ({ ...row, recipeId: id })),
      });
      return { oldImageKey: recipe.imageKey };
    });
  } catch (error) {
    return { ok: false, error: toRecipeError(error) };
  }
  if (!saved) {
    return { ok: false, error: "notFound" };
  }

  // Efter transaktionen – en fil hos UploadThing går inte att rulla tillbaka.
  const { oldImageKey } = saved;
  if (oldImageKey && oldImageKey !== input.imageKey) {
    await deleteUnusedUpload(oldImageKey);
  }
  await deleteAbandonedUploads();
  return { ok: true, id };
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
