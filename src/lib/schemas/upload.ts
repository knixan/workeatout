// Receptbilder: tillåtna filer och validering. Samma gränser i FileRoutern
// (src/lib/uploadthing.ts), i uppladdningsknappen och i actions.
import { z } from "zod";

/** Bara vanliga fotoformat – inte SVG, som kan innehålla skript. */
export const RECIPE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

/** Högst 4 MB. I UploadThings format i FileRoutern, i byte i klienten. */
export const RECIPE_IMAGE_MAX_SIZE = "4MB";
export const RECIPE_IMAGE_MAX_BYTES = 4 * 1024 * 1024;

/** Till hjälptexten under knappen. */
export const RECIPE_IMAGE_HINT = "JPG, PNG eller WebP, högst 4 MB";

/**
 * UploadThings filnyckel: bokstäver och siffror (sqids), ca 48 tecken.
 * Nyckeln kommer från klienten – den kontrolleras ändå mot tabellen Upload.
 */
export const uploadKeySchema = z
  .string("Bilden saknas")
  .regex(/^[A-Za-z0-9_-]{1,200}$/, "Bilden saknas");

const recipeIdSchema = z
  .string("Receptet finns inte")
  .min(1, "Receptet finns inte");

/** Byt receptets bild till en fil som just laddats upp. */
export const setRecipeImageSchema = z.object({
  recipeId: recipeIdSchema,
  key: uploadKeySchema,
});

export type SetRecipeImageInput = z.infer<typeof setRecipeImageSchema>;

/** Ta bort receptets bild (receptet visar då måltidens bild). */
export const removeRecipeImageSchema = z.object({
  recipeId: recipeIdSchema,
});

/** Fel vid byte av bild som admin kan åtgärda. */
export const RECIPE_IMAGE_ERRORS = {
  recipeNotFound: "Receptet finns inte längre. Ladda om sidan.",
  uploadNotFound: "Bilden hittades inte. Ladda upp den igen.",
  uploadInUse: "Bilden används redan av ett annat recept",
  conflict: "Bilden ändrades samtidigt av någon annan. Ladda om sidan.",
} as const;

export type RecipeImageError = keyof typeof RECIPE_IMAGE_ERRORS;
