"use server";

import { revalidatePath } from "next/cache";

import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  RECIPE_IMAGE_ERRORS,
  removeRecipeImageSchema,
  setRecipeImageSchema,
} from "@/lib/schemas/upload";
import * as recipeImages from "@/lib/services/recipe-images";
import { requireAdmin } from "@/lib/session";

// Receptbilder i admin. Själva filen laddas upp till UploadThing först
// (src/lib/uploadthing.ts) – här kopplas den till receptet. Varje action
// kräver admin (admin-guard.test.ts kontrollerar det).
//
// Ordning: 1) admin, 2) zod, 3) service, 4) revalidatePath.

function toResult(
  result: recipeImages.RecipeImageResult,
  message: string,
): ActionResult {
  if (!result.ok) {
    return failure(RECIPE_IMAGE_ERRORS[result.error]);
  }
  // Listan och sidan för att ändra receptet (/admin/recept/<id>).
  revalidatePath(ROUTES.adminRecipes, "layout");
  // Receptlistan och receptsidorna visar bilden.
  revalidatePath(ROUTES.recipes, "layout");
  return success(message);
}

export async function setRecipeImage(input: unknown): Promise<ActionResult> {
  await requireAdmin();

  const parsed = setRecipeImageSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await recipeImages.setRecipeImage(
      parsed.data.recipeId,
      parsed.data.key,
    );
    return toResult(result, "Bilden är sparad");
  } catch {
    return failure();
  }
}

export async function removeRecipeImage(input: unknown): Promise<ActionResult> {
  await requireAdmin();

  const parsed = removeRecipeImageSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await recipeImages.removeRecipeImage(parsed.data.recipeId);
    return toResult(result, "Bilden är borttagen");
  } catch {
    return failure();
  }
}
