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

/**
 * Släpp en bild som laddats upp i receptformuläret men aldrig sparats (admin
 * valde en annan eller tog bort den). Servern raderar bara filer som inget
 * recept använder.
 */
export const discardUploadSchema = z.object({
  key: uploadKeySchema,
});
