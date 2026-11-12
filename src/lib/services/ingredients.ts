import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  IngredientCategory,
  IngredientError,
  IngredientInput,
  PortionRole,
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
  /** Skalas den vid större portioner (kolhydrat, protein) eller inte (fast)? */
  portionRole: PortionRole;
  /** Antal recept som använder ingrediensen. Fler än 0 = enheten är låst. */
  recipeCount: number;
};

export type IngredientWriteResult =
  { ok: true } | { ok: false; error: IngredientError };

/** Det receptformuläret behöver för att välja en ingrediens. */
export type IngredientOption = {
  id: string;
  name: string;
  unit: Unit;
};

export type IngredientCreateResult =
  | { ok: true; ingredient: IngredientOption }
  | { ok: false; error: IngredientError };

/**
 * Alla ingredienser, eller bara de vars namn innehåller `search` och/eller
 * som har rollen `portionRole`. Sökningen ska vara normaliserad
 * (ingredientSearchSchema) – namnen sparas med gemener, så det räcker med
 * `contains`.
 */
export async function listIngredients(
  search?: string,
  portionRole?: PortionRole,
): Promise<AdminIngredient[]> {
  const ingredients = await prisma.ingredient.findMany({
    where: {
      ...(search ? { name: { contains: search } } : {}),
      ...(portionRole ? { portionRole } : {}),
    },
    select: {
      id: true,
      name: true,
      unit: true,
      category: true,
      isStaple: true,
      portionRole: true,
      _count: { select: { recipes: true } },
    },
  });

  return ingredients.map(({ _count, ...ingredient }) => ({
    ...ingredient,
    recipeCount: _count.recipes,
  }));
}

/** Svensk ordning, så att Å, Ä och Ö hamnar sist – databasens sortering kan vara engelsk. */
const byName = new Intl.Collator("sv-SE").compare;

/** Alla ingredienser att välja bland i receptformuläret, i namnordning. */
export async function listIngredientOptions(): Promise<IngredientOption[]> {
  const ingredients = await prisma.ingredient.findMany({
    select: { id: true, name: true, unit: true },
  });
  return ingredients.sort((a, b) => byName(a.name, b.name));
}

/** Namnet är unikt i databasen – två admins kan inte skapa samma samtidigt. */
function isDuplicateName(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

/** Skapar en ingrediens och ger tillbaka den – receptformuläret väljer den direkt. */
export async function createIngredient(
  input: IngredientInput,
): Promise<IngredientCreateResult> {
  try {
    const ingredient = await prisma.ingredient.create({
      data: input,
      select: { id: true, name: true, unit: true },
    });
    return { ok: true, ingredient };
  } catch (error) {
    if (isDuplicateName(error)) {
      return { ok: false, error: "duplicate" };
    }
    throw error;
  }
}

/**
 * Ändrar namn, kategori, basvara, roll – och enheten, men bara om ingen använder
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
