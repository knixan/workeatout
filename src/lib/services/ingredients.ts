import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  IngredientCategory,
  IngredientError,
  IngredientInput,
  Unit,
} from "@/lib/schemas/ingredient";

// Ingredienserna i admin. Ingredienser är gemensamt innehåll, inte
// användardata – därför tar funktionerna inget userId. Anroparen kontrollerar
// att det är en admin (requireAdmin) innan den läser eller skriver.

export type AdminIngredient = {
  id: string;
  name: string;
  unit: Unit;
  category: IngredientCategory;
  isStaple: boolean;
  /** Antal recept som använder ingrediensen. Fler än 0 = enheten är låst. */
  recipeCount: number;
};

export type IngredientWriteResult =
  { ok: true } | { ok: false; error: IngredientError };

/**
 * Alla ingredienser, eller bara de vars namn innehåller `search`. Sökningen
 * ska vara normaliserad (ingredientSearchSchema) – namnen sparas med gemener,
 * så det räcker med `contains`.
 */
export async function listIngredients(
  search?: string,
): Promise<AdminIngredient[]> {
  const ingredients = await prisma.ingredient.findMany({
    where: search ? { name: { contains: search } } : undefined,
    select: {
      id: true,
      name: true,
      unit: true,
      category: true,
      isStaple: true,
      _count: { select: { recipes: true } },
    },
  });

  return ingredients.map(({ _count, ...ingredient }) => ({
    ...ingredient,
    recipeCount: _count.recipes,
  }));
}

/** Namnet är unikt i databasen – två admins kan inte skapa samma samtidigt. */
function isDuplicateName(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function createIngredient(
  input: IngredientInput,
): Promise<IngredientWriteResult> {
  try {
    await prisma.ingredient.create({ data: input, select: { id: true } });
  } catch (error) {
    if (isDuplicateName(error)) {
      return { ok: false, error: "duplicate" };
    }
    throw error;
  }
  return { ok: true };
}

/**
 * Ändrar namn, kategori, basvara – och enheten, men bara om ingen använder
 * ingrediensen. Villkoret ligger i själva UPDATE-frågan (inte en läsning
 * först), så att ett recept som får ingrediensen samtidigt inte hinner emellan.
 */
export async function updateIngredient(
  id: string,
  input: IngredientInput,
): Promise<IngredientWriteResult> {
  let updated: number;
  try {
    ({ count: updated } = await prisma.ingredient.updateMany({
      where: {
        id,
        // Samma enhet som förut, eller inte med i något recept.
        OR: [{ unit: input.unit }, { recipes: { none: {} } }],
      },
      data: input,
    }));
  } catch (error) {
    if (isDuplicateName(error)) {
      return { ok: false, error: "duplicate" };
    }
    throw error;
  }

  if (updated === 1) {
    return { ok: true };
  }

  // Ingen rad ändrades: antingen finns ingrediensen inte, eller så är enheten låst.
  const exists = await prisma.ingredient.findUnique({
    where: { id },
    select: { id: true },
  });
  return { ok: false, error: exists ? "unitLocked" : "notFound" };
}
