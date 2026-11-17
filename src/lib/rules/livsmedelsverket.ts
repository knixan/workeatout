// Livsmedelsverkets livsmedelsdatabas (#59): tolkningen av API:ts svar. Rena
// funktioner – importen görs av prisma/import-livsmedel.ts.
//
// Licens: CC BY 4.0. Källhänvisningen (LIVSMEDELSVERKET_ATTRIBUTION) visas i
// appen där man söker livsmedel.
import { z } from "zod";

export const LIVSMEDELSVERKET_API =
  "https://dataportal.livsmedelsverket.se/livsmedel/api/v1";

export const LIVSMEDELSVERKET_ATTRIBUTION = {
  text: "Näringsvärden från Livsmedelsverkets livsmedelsdatabas (CC BY 4.0).",
  href: "https://www.livsmedelsverket.se/livsmedelsdatabasen",
} as const;

const listItemSchema = z.object({
  nummer: z.number().int().positive(),
  namn: z.string().trim().min(1),
  version: z.string(),
});

/** En sida av listan med livsmedel. */
export const livsmedelListSchema = z.object({
  _meta: z.object({ totalRecords: z.number().int().nonnegative() }),
  livsmedel: z.array(listItemSchema),
});

export type LivsmedelListItem = z.infer<typeof listItemSchema>;

const nutrientSchema = z.object({
  euroFIRkod: z.string(),
  varde: z.number(),
  enhet: z.string(),
});

export const livsmedelNutrientsSchema = z.array(nutrientSchema);

export type FoodNutrition = {
  /** Per 100 g. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

/** En decimal räcker. */
function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Kcal, protein, tillgängliga kolhydrater och fett per 100 g ur listan med
 * näringsvärden, eller null om något av dem saknas. Energin finns två gånger
 * (kJ och kcal) med samma kod – vi tar den i kcal.
 */
export function parseLivsmedelNutrition(
  nutrients: z.infer<typeof livsmedelNutrientsSchema>,
): FoodNutrition | null {
  const find = (code: string, unit: string) =>
    nutrients.find(
      (nutrient) => nutrient.euroFIRkod === code && nutrient.enhet === unit,
    )?.varde;

  const kcal = find("ENERC", "kcal");
  const protein = find("PROT", "g");
  const carbs = find("CHO", "g");
  const fat = find("FAT", "g");
  if (
    [kcal, protein, carbs, fat].some(
      (value) => value === undefined || !Number.isFinite(value) || value < 0,
    )
  ) {
    return null;
  }
  return {
    kcal: round1(kcal!),
    protein: round1(protein!),
    carbs: round1(carbs!),
    fat: round1(fat!),
  };
}
