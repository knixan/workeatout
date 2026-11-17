import { describe, expect, it } from "vitest";

import {
  livsmedelListSchema,
  parseLivsmedelNutrition,
} from "@/lib/rules/livsmedelsverket";

const nutrient = (euroFIRkod: string, varde: number, enhet: string) => ({
  euroFIRkod,
  varde,
  enhet,
});

describe("parseLivsmedelNutrition", () => {
  it("tar kcal (inte kJ), protein, tillgängliga kolhydrater och fett", () => {
    expect(
      parseLivsmedelNutrition([
        nutrient("ENERC", 372, "kJ"),
        nutrient("ENERC", 89, "kcal"),
        nutrient("PROT", 1.13, "g"),
        nutrient("CHO", 20.04, "g"),
        nutrient("FAT", 0.3, "g"),
        nutrient("FIBT", 1.7, "g"),
      ]),
    ).toEqual({ kcal: 89, protein: 1.1, carbs: 20, fat: 0.3 });
  });

  it("ger null när något av värdena saknas", () => {
    expect(
      parseLivsmedelNutrition([
        nutrient("ENERC", 89, "kcal"),
        nutrient("PROT", 1, "g"),
        nutrient("FAT", 0.3, "g"),
      ]),
    ).toBeNull();
  });

  it("ger null för negativa värden", () => {
    expect(
      parseLivsmedelNutrition([
        nutrient("ENERC", 89, "kcal"),
        nutrient("PROT", -1, "g"),
        nutrient("CHO", 20, "g"),
        nutrient("FAT", 0.3, "g"),
      ]),
    ).toBeNull();
  });
});

describe("livsmedelListSchema", () => {
  it("läser en sida av listan", () => {
    const page = livsmedelListSchema.parse({
      _meta: { totalRecords: 2606, offset: 0, limit: 1, count: 1 },
      livsmedel: [
        { nummer: 1, namn: "Nöt talg", version: "2026-06-29T00:18:24.893" },
      ],
    });
    expect(page.livsmedel[0]).toEqual({
      nummer: 1,
      namn: "Nöt talg",
      version: "2026-06-29T00:18:24.893",
    });
  });
});
