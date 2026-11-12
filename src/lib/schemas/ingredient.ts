// Ingredienser: enheter, kategorier i inköpslistan och validering.
// Värdena kommer från enum-typerna i prisma/schema.prisma – lägg till nya där,
// så säger TypeScript till om en etikett saknas här.
import { z } from "zod";

import {
  IngredientCategory,
  PortionRole,
  Unit,
} from "@/generated/prisma/enums";

export { IngredientCategory, PortionRole, Unit };

/** Enheterna i den ordning de visas i formulär. */
export const UNITS = Object.values(Unit);

export const UNIT_LABELS: Record<Unit, string> = {
  g: "g",
  dl: "dl",
  st: "st",
  msk: "msk",
  tsk: "tsk",
  efter_smak: "efter smak",
};

/** Kategorierna i den ordning de visas i inköpslistan. */
export const INGREDIENT_CATEGORIES = Object.values(IngredientCategory);

export const INGREDIENT_CATEGORY_LABELS: Record<IngredientCategory, string> = {
  frukt_gront: "Frukt & grönt",
  brod: "Bröd",
  kott_fisk: "Kött & fisk",
  mejeri_agg: "Mejeri & ägg",
  frys: "Frysvaror",
  skafferi: "Skafferi",
  kryddor: "Kryddor & smaksättning",
  proteinpulver: "Proteinpulver",
  ovrigt: "Övrigt",
};

/** Rollerna i den ordning de visas i formulär och filter. */
export const PORTION_ROLES = Object.values(PortionRole);

export const PORTION_ROLE_LABELS: Record<PortionRole, string> = {
  kolhydrat: "Kolhydrat",
  protein: "Protein",
  fast: "Fast",
};

/** Förklaringen i admin: vad som händer med ingrediensen vid större portioner. */
export const PORTION_ROLE_DESCRIPTIONS: Record<PortionRole, string> = {
  kolhydrat: "Skalas mest, t.ex. ris, pasta, potatis, havregryn och bröd.",
  protein: "Skalas lite, t.ex. kött, fisk, ägg, kvarg och proteinpulver.",
  fast: "Skalas inte, t.ex. grönsaker, frukt, kryddor, såser och olja.",
};

export const INGREDIENT_NAME_MAX = 80;

/**
 * Samma ingrediens ska bara finnas en gång: " Havregryn " och "havregryn" är
 * samma. Namnet sparas med gemener och visas med stor bokstav där det behövs.
 */
export function normalizeIngredientName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLocaleLowerCase("sv-SE");
}

export const ingredientSchema = z.object({
  name: z
    .string()
    .transform(normalizeIngredientName)
    .pipe(
      z
        .string()
        .min(1, "Skriv ett namn")
        .max(
          INGREDIENT_NAME_MAX,
          `Namnet får vara högst ${INGREDIENT_NAME_MAX} tecken`,
        ),
    ),
  unit: z.enum(Unit, "Välj en enhet"),
  category: z.enum(IngredientCategory, "Välj en kategori"),
  isStaple: z.boolean().default(false),
  portionRole: z.enum(PortionRole, "Välj en roll").default(PortionRole.fast),
});

export type IngredientInput = z.infer<typeof ingredientSchema>;

/** Ändra en ingrediens. Id:t kontrolleras mot databasen i servicen. */
export const updateIngredientSchema = ingredientSchema.extend({
  id: z.string().min(1, "Ingrediensen finns inte"),
});

export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>;

/**
 * Filtret på roll i admin (?roll=). Okänt, upprepat eller inget = alla roller.
 */
export const portionRoleFilterSchema = z
  .enum(PortionRole)
  .optional()
  .catch(undefined);

/**
 * Sökningen i admin (?sok=). Normaliseras som namnen, så att "Havregryn "
 * hittar "havregryn". Tomt eller ogiltigt (t.ex. två ?sok=) = ingen sökning.
 */
export const ingredientSearchSchema = z
  .string()
  .transform(normalizeIngredientName)
  .pipe(z.string().min(1).max(INGREDIENT_NAME_MAX))
  .optional()
  .catch(undefined);

/**
 * Fel vid skrivningar som admin kan åtgärda. Namnet är unikt i databasen
 * (normaliserat), och enheten är låst när ingrediensen används i ett recept.
 */
export const INGREDIENT_ERRORS = {
  duplicate: "Det finns redan en ingrediens med det namnet",
  unitLocked: "Enheten går inte att ändra – ingrediensen används i ett recept",
  notFound: "Ingrediensen finns inte längre. Ladda om sidan.",
} as const;

export type IngredientError = keyof typeof INGREDIENT_ERRORS;

// ─── Mängd ───────────────────────────────────────────────────────────────────

/** Största mängd på en rad. Kolumnen (Decimal(7, 2)) rymmer 99 999,99. */
export const AMOUNT_MAX = 9999;

/**
 * Mängd i ingrediensens enhet, t.ex. "1,5" (dl) eller 150 (g). Högst två
 * decimaler. Resultatet är en sträng med punkt ("1.5"), som Prisma sparar
 * exakt som Decimal – ett JS-tal kan ge avrundningsfel (0.1 + 0.2).
 */
export const amountSchema = z.coerce
  .string()
  .trim()
  .transform((value) => value.replace(",", "."))
  .pipe(
    z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "Skriv mängden som ett tal, t.ex. 1,5")
      .refine((value) => Number(value) > 0, "Mängden måste vara större än 0")
      .refine(
        (value) => Number(value) <= AMOUNT_MAX,
        `Mängden får vara högst ${AMOUNT_MAX}`,
      ),
  )
  .transform((value) => String(Number(value)));

/** Anteckningen på en rad i ett recept, t.ex. "eller hallon". */
export const INGREDIENT_NOTE_MAX = 120;

/**
 * Raden i ett recept. Ingrediensens enhet ligger i databasen, så att mängden
 * passar enheten kontrolleras i servicen med `checkAmountForUnit`.
 */
export const recipeIngredientSchema = z.object({
  ingredientId: z.string().min(1, "Välj en ingrediens"),
  // Ett tomt fält (efter smak) blir null.
  amount: z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    amountSchema.nullable(),
  ),
  note: z
    .string()
    .trim()
    .max(
      INGREDIENT_NOTE_MAX,
      `Anteckningen får vara högst ${INGREDIENT_NOTE_MAX} tecken`,
    )
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .default(null),
});

export type RecipeIngredientInput = z.infer<typeof recipeIngredientSchema>;

/**
 * En ingrediens med enheten _efter smak_ har ingen mängd, alla andra måste ha
 * en. Ger ett felmeddelande, eller `null` om mängden passar.
 */
export function checkAmountForUnit(
  unit: Unit,
  amount: string | null,
): string | null {
  if (unit === Unit.efter_smak) {
    return amount === null ? null : "Efter smak har ingen mängd";
  }
  return amount === null ? `Skriv en mängd i ${UNIT_LABELS[unit]}` : null;
}
