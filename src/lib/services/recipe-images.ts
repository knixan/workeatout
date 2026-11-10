import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { RecipeImageError } from "@/lib/schemas/upload";
import { deleteUnusedUpload } from "@/lib/services/uploads";

// Receptets bild i admin. Recept är gemensamt innehåll, inte användardata –
// därför tar funktionerna inget userId. Anroparen kontrollerar att det är en
// admin (requireAdmin) innan den skriver.

export type RecipeImageResult =
  { ok: true } | { ok: false; error: RecipeImageError };

/**
 * Byter receptets bild till en uppladdad fil, och raderar den gamla.
 *
 * Nyckeln kommer från klienten, men databasen kontrollerar den: imageKey är
 * en främmande nyckel till Upload (bara registrerade filer) och unik (en bild
 * per recept). Villkoret på den gamla bilden ligger i själva UPDATE-frågan, så
 * att två admins som byter samtidigt inte raderar varandras bilder.
 */
export async function setRecipeImage(
  recipeId: string,
  key: string,
): Promise<RecipeImageResult> {
  return replaceImage(recipeId, key);
}

/** Tar bort receptets bild (receptet visar då måltidens bild) och raderar filen. */
export async function removeRecipeImage(
  recipeId: string,
): Promise<RecipeImageResult> {
  return replaceImage(recipeId, null);
}

async function replaceImage(
  recipeId: string,
  key: string | null,
): Promise<RecipeImageResult> {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { imageKey: true },
  });
  if (!recipe) {
    return { ok: false, error: "recipeNotFound" };
  }

  const oldKey = recipe.imageKey;
  if (oldKey === key) {
    return { ok: true };
  }

  let updated: number;
  try {
    ({ count: updated } = await prisma.recipe.updateMany({
      // Bara om bilden är densamma som nyss – annars har någon hunnit emellan.
      where: { id: recipeId, imageKey: oldKey },
      data: { imageKey: key },
    }));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // Främmande nyckel: filen finns inte i Upload (aldrig registrerad).
      if (error.code === "P2003") {
        return { ok: false, error: "uploadNotFound" };
      }
      // Unik: filen är redan ett annat recepts bild.
      if (error.code === "P2002") {
        return { ok: false, error: "uploadInUse" };
      }
    }
    throw error;
  }

  if (updated === 0) {
    return { ok: false, error: "conflict" };
  }

  if (oldKey) {
    await deleteUnusedUpload(oldKey);
  }
  return { ok: true };
}
