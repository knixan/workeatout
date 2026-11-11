// Recept: måltider, näringsvärden och validering.
// Måltiderna kommer från enum-typen `Meal` i prisma/schema.prisma.
import { z } from "zod";

import { Meal } from "@/generated/prisma/enums";
import { recipeIngredientSchema } from "@/lib/schemas/ingredient";
import { uploadKeySchema } from "@/lib/schemas/upload";

export { Meal };

/** Måltiderna i den ordning de visas (som dagen går). */
export const MEALS = Object.values(Meal);

export const MEAL_LABELS: Record<Meal, string> = {
  frukost: "Frukost",
  mellanmal: "Mellanmål",
  lunch_middag: "Lunch/Middag",
  kvallsmat: "Kvällsmat",
  kall_sas: "Kalla såser",
};

/**
 * Filtret på receptsidan, från `?maltid=` (t.ex. från startsidan). Ett okänt
 * värde, flera värden eller inget alls ger `undefined` = alla recept.
 */
export const mealFilterSchema = z.enum(Meal).optional().catch(undefined);

export const RECIPE_TITLE_MAX = 120;
export const RECIPE_INSTRUCTIONS_MAX = 5000;
export const PREP_TIME_MAX_MINUTES = 600;
/** Rimliga övre gränser per portion – fångar skrivfel som 3800 i stället för 380. */
export const KCAL_MAX = 3000;
export const MACRO_MAX_GRAMS = 300;

/** Gemener, siffror och bindestreck, t.ex. "kanelgrot-med-kvarg-och-bar". */
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Ett heltal från ett formulär (sträng) eller från kod (tal). Ett tomt fält
 * blir ett fel – inte 0, som `z.coerce.number()` annars gör av "".
 */
function wholeNumber(min: number, max: number, unit: string) {
  return z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z.coerce
      .number("Skriv ett tal")
      .int("Skriv ett heltal")
      .min(min, `Minst ${min} ${unit}`)
      .max(max, `Högst ${max} ${unit}`),
  );
}

/**
 * Näringsvärden per portion. De är uppskattningar: ett ca-värde per fält
 * (ett intervall i v1 sparas som mittvärdet) och visas alltid som "ca …".
 */
export const nutritionSchema = z.object({
  kcal: wholeNumber(0, KCAL_MAX, "kcal"),
  protein: wholeNumber(0, MACRO_MAX_GRAMS, "g"),
  carbs: wholeNumber(0, MACRO_MAX_GRAMS, "g"),
  fat: wholeNumber(0, MACRO_MAX_GRAMS, "g"),
});

export const recipeSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Skriv en titel")
      .max(
        RECIPE_TITLE_MAX,
        `Titeln får vara högst ${RECIPE_TITLE_MAX} tecken`,
      ),
    slug: z
      .string()
      .trim()
      .max(
        RECIPE_TITLE_MAX,
        `Adressen får vara högst ${RECIPE_TITLE_MAX} tecken`,
      )
      .regex(SLUG_PATTERN, "Bara a–z, siffror och bindestreck"),
    meal: z.enum(Meal, "Välj en måltid"),
    prepTimeMinutes: wholeNumber(1, PREP_TIME_MAX_MINUTES, "minuter"),
    instructions: z
      .string()
      .trim()
      .min(1, "Skriv hur man gör")
      .max(
        RECIPE_INSTRUCTIONS_MAX,
        `Instruktionerna får vara högst ${RECIPE_INSTRUCTIONS_MAX} tecken`,
      ),
    published: z.boolean().default(false),
    /**
     * Bilden: en fil som laddats upp i formuläret (tabellen Upload). Null =
     * ingen egen bild – receptet visar måltidens bild. Servern kontrollerar
     * att filen är registrerad och inte används av ett annat recept.
     */
    imageKey: uploadKeySchema.nullable().default(null),
    ingredients: z
      .array(recipeIngredientSchema)
      .min(1, "Lägg till minst en ingrediens")
      .refine(
        (rows) =>
          new Set(rows.map((row) => row.ingredientId)).size === rows.length,
        "Samma ingrediens finns flera gånger – slå ihop raderna",
      ),
  })
  .extend(nutritionSchema.shape);

export type RecipeInput = z.infer<typeof recipeSchema>;

// ─── Admin ───────────────────────────────────────────────────────────────────

/**
 * Ändra ett recept. Publiceringen ändras inte här utan med en egen knapp
 * (setRecipePublishedSchema) – då kan ett formulär som är öppet i en annan
 * flik aldrig publicera om ett recept som någon just har avpublicerat.
 */
export const updateRecipeSchema = recipeSchema
  .omit({ published: true })
  .extend({
    id: z.string().min(1, "Receptet finns inte"),
  });

export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;

export const recipeIdSchema = z.object({
  recipeId: z.string().min(1, "Receptet finns inte"),
});

export const setRecipePublishedSchema = recipeIdSchema.extend({
  published: z.boolean(),
});

/**
 * Fel vid skrivningar som admin kan åtgärda. Adressen (slug) är unik i
 * databasen, och ett recept i någons veckomeny kan inte raderas.
 */
export const RECIPE_ERRORS = {
  slugTaken: "Adressen används redan av ett annat recept – välj en annan",
  notFound: "Receptet finns inte längre. Ladda om sidan.",
  ingredientNotFound:
    "En av ingredienserna finns inte längre. Ladda om sidan och välj den igen.",
  inMenu:
    "Receptet finns i en veckomeny och kan inte raderas. Avpublicera det i stället.",
  imageNotFound: "Bilden hittades inte. Ladda upp den igen.",
  imageInUse: "Bilden används redan av ett annat recept – ladda upp en egen",
} as const;

export type RecipeError = keyof typeof RECIPE_ERRORS;

export const RECIPE_STATUSES = ["publicerat", "opublicerat"] as const;
export type RecipeStatus = (typeof RECIPE_STATUSES)[number];

export const RECIPE_STATUS_LABELS: Record<RecipeStatus, string> = {
  publicerat: "Publicerat",
  opublicerat: "Inte publicerat",
};

/**
 * Sök och filter i admin: `?sok=`, `?maltid=` och `?status=`. Ett tomt,
 * okänt eller upprepat värde ger `undefined` = inget filter.
 */
export const adminRecipeFilterSchema = z.object({
  search: z
    .string()
    .trim()
    .min(1)
    .max(RECIPE_TITLE_MAX)
    .optional()
    .catch(undefined),
  meal: mealFilterSchema,
  status: z.enum(RECIPE_STATUSES).optional().catch(undefined),
});

export type AdminRecipeFilter = z.infer<typeof adminRecipeFilterSchema>;
