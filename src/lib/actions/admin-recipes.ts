"use server";

import { revalidatePath } from "next/cache";
import { RedirectType, redirect } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  successWithData,
  type ActionFailure,
  type ActionResult,
  type ActionResultWithData,
} from "@/lib/schemas/action-result";
import {
  RECIPE_ERRORS,
  recipeIdSchema,
  recipeSchema,
  setRecipePublishedSchema,
  updateRecipeSchema,
} from "@/lib/schemas/recipe";
import * as adminRecipes from "@/lib/services/admin-recipes";
import { requireAdmin } from "@/lib/session";

// Recept i admin (/admin/recept). Varje action kräver admin – inte bara
// sidan (admin-guard.test.ts kontrollerar det). Bilden sparas med receptet
// (imageKey) – den har laddats upp till UploadThing från formuläret innan.
//
// Ordning: 1) admin, 2) zod, 3) service, 4) revalidatePath.

/** Adminsidorna och de publika receptsidorna visar recepten. */
function revalidateRecipes() {
  revalidatePath(ROUTES.admin, "layout");
  revalidatePath(ROUTES.recipes, "layout");
}

function toFailure(
  result: Exclude<adminRecipes.RecipeWriteResult, { ok: true }>,
): ActionFailure {
  if (result.error === "invalidAmount") {
    return failure(`${result.ingredientName}: ${result.message}`);
  }
  return failure(RECIPE_ERRORS[result.error]);
}

/** Skapar ett recept. Svaret har id:t, så att formuläret kan gå vidare till receptet. */
export async function createRecipe(
  input: unknown,
): Promise<ActionResultWithData<{ id: string }>> {
  await requireAdmin();

  const parsed = recipeSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await adminRecipes.createRecipe(parsed.data);
    if (!result.ok) {
      return toFailure(result);
    }
    revalidateRecipes();
    return successWithData("Receptet är skapat", { id: result.id });
  } catch {
    return failure();
  }
}

export async function updateRecipe(input: unknown): Promise<ActionResult> {
  await requireAdmin();

  const parsed = updateRecipeSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { id, ...data } = parsed.data;
  try {
    const result = await adminRecipes.updateRecipe(id, data);
    if (!result.ok) {
      return toFailure(result);
    }
    revalidateRecipes();
    return success("Receptet är sparat");
  } catch {
    return failure();
  }
}

export async function setRecipePublished(
  input: unknown,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = setRecipePublishedSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { recipeId, published } = parsed.data;
  try {
    const result = await adminRecipes.setRecipePublished(recipeId, published);
    if (!result.ok) {
      return failure(RECIPE_ERRORS[result.error]);
    }
    revalidateRecipes();
    return success(
      published ? "Receptet är publicerat" : "Receptet är avpublicerat",
    );
  } catch {
    return failure();
  }
}

/**
 * Raderar ett recept som inte finns i någon veckomeny (annars: avpublicera)
 * och går till listan. Svarar bara vid fel.
 *
 * Redirect i stället för ett svar: revalidatePath renderar om sidan admin
 * står på i samma svar – och receptets sida finns inte längre (404).
 */
export async function deleteRecipe(input: unknown): Promise<ActionResult> {
  await requireAdmin();

  const parsed = recipeIdSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  let result: adminRecipes.RecipeChangeResult;
  try {
    result = await adminRecipes.deleteRecipe(parsed.data.recipeId);
  } catch {
    return failure();
  }
  if (!result.ok) {
    return failure(RECIPE_ERRORS[result.error]);
  }

  revalidateRecipes();
  // Utanför try – redirect kastar ett fel som Next tar hand om.
  redirect(ROUTES.adminRecipes, RedirectType.replace);
}
