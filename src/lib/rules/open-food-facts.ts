// Open Food Facts (#60): adressen och tolkningen av svaret. Rena funktioner –
// anropet görs av src/lib/services/food-products.ts, från servern.
//
// Datan är fri (ODbL) men kräver källhänvisning, och Open Food Facts vill att
// varje app skickar en egen User-Agent. Den innehåller bara appens namn och
// adress – aldrig något om användaren.
import { z } from "zod";

export const OPEN_FOOD_FACTS_API = "https://world.openfoodfacts.org/api/v2";

/** Bara fälten vi använder – mindre svar och mindre att lita på. */
export const OPEN_FOOD_FACTS_FIELDS = [
  "product_name_sv",
  "product_name",
  "generic_name_sv",
  "brands",
  "nutriments",
] as const;

/** Varan med streckkoden `barcode` (redan kontrollerad: bara siffror). */
export function openFoodFactsUrl(barcode: string): string {
  return `${OPEN_FOOD_FACTS_API}/product/${barcode}?fields=${OPEN_FOOD_FACTS_FIELDS.join(",")}`;
}

/** "Workeatout/1.0 (+https://workeatout.se)". Inget om användaren. */
export function openFoodFactsUserAgent(appUrl: string): string {
  return `Workeatout/1.0 (+${appUrl})`;
}

/** Ett tal ur svaret. Open Food Facts skickar ibland text, ibland inget. */
const nutrient = z.coerce
  .number()
  .finite()
  .nonnegative()
  .optional()
  .catch(undefined);

const responseSchema = z.object({
  status: z.coerce.number().optional().catch(undefined),
  product: z
    .object({
      product_name_sv: z.string().optional().catch(undefined),
      product_name: z.string().optional().catch(undefined),
      generic_name_sv: z.string().optional().catch(undefined),
      brands: z.string().optional().catch(undefined),
      nutriments: z
        .object({
          "energy-kcal_100g": nutrient,
          energy_100g: nutrient,
          proteins_100g: nutrient,
          carbohydrates_100g: nutrient,
          fat_100g: nutrient,
        })
        .optional()
        .catch(undefined),
    })
    .optional()
    .catch(undefined),
});

/** En vara som vi sparar i FoodProduct. Värdena är per 100 g och kan saknas. */
export type OpenFoodFactsProduct = {
  name: string;
  brand: string | null;
  kcal: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
};

const KJ_PER_KCAL = 4.184;
/** Längsta namn vi sparar – samma som en post i dagboken. */
const NAME_MAX = 120;

/** En decimal räcker – mer exakt är det aldrig. */
function round1(value: number | undefined): number | null {
  return value === undefined ? null : Math.round(value * 10) / 10;
}

function clean(text: string | undefined): string | null {
  const value = text?.replace(/\s+/g, " ").trim();
  return value ? value.slice(0, NAME_MAX) : null;
}

/**
 * Svaret från Open Food Facts → varan, eller null om den inte finns. Lita
 * aldrig på svaret: allt valideras, text kortas och konstiga tal blir null.
 * En vara utan namn och utan näringsvärden räknas som att den inte finns.
 */
export function parseOpenFoodFactsProduct(
  json: unknown,
): OpenFoodFactsProduct | null {
  const parsed = responseSchema.safeParse(json);
  if (!parsed.success || parsed.data.status === 0 || !parsed.data.product) {
    return null;
  }
  const { product } = parsed.data;
  const nutriments = product.nutriments ?? {};

  const kcalFromKj =
    nutriments.energy_100g === undefined
      ? undefined
      : nutriments.energy_100g / KJ_PER_KCAL;
  const kcal = round1(nutriments["energy-kcal_100g"] ?? kcalFromKj);
  const protein = round1(nutriments.proteins_100g);
  const carbs = round1(nutriments.carbohydrates_100g);
  const fat = round1(nutriments.fat_100g);

  const name =
    clean(product.product_name_sv) ??
    clean(product.product_name) ??
    clean(product.generic_name_sv);
  const hasNutrition = [kcal, protein, carbs, fat].some((v) => v !== null);
  if (!name && !hasNutrition) {
    return null;
  }

  // "Arla, Arla Foods" → "Arla".
  const brand = clean(product.brands?.split(",")[0]);
  return {
    name: name ?? "Okänd vara",
    brand,
    kcal,
    protein,
    carbs,
    fat,
  };
}
