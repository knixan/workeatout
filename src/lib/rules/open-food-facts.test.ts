import { describe, expect, it } from "vitest";

import {
  openFoodFactsUrl,
  openFoodFactsUserAgent,
  parseOpenFoodFactsProduct,
} from "@/lib/rules/open-food-facts";

describe("openFoodFactsUrl", () => {
  it("frågar bara efter fälten vi använder", () => {
    expect(openFoodFactsUrl("7310865004703")).toBe(
      "https://world.openfoodfacts.org/api/v2/product/7310865004703?fields=product_name_sv,product_name,generic_name_sv,brands,nutriments",
    );
  });
});

describe("openFoodFactsUserAgent", () => {
  it("innehåller bara appens namn och adress", () => {
    expect(openFoodFactsUserAgent("https://workeatout.se")).toBe(
      "Workeatout/1.0 (+https://workeatout.se)",
    );
  });
});

describe("parseOpenFoodFactsProduct", () => {
  it("läser namn, märke och näringsvärden per 100 g", () => {
    expect(
      parseOpenFoodFactsProduct({
        status: 1,
        product: {
          product_name_sv: "Matlagningsgrädde 12%",
          product_name: "Cooking cream",
          brands: "Arla, Arla Foods",
          nutriments: {
            "energy-kcal_100g": 100,
            proteins_100g: 3.1,
            carbohydrates_100g: 3.4,
            fat_100g: 12,
          },
        },
      }),
    ).toEqual({
      name: "Matlagningsgrädde 12%",
      brand: "Arla",
      kcal: 100,
      protein: 3.1,
      carbs: 3.4,
      fat: 12,
    });
  });

  it("räknar om kJ till kcal när kcal saknas", () => {
    const product = parseOpenFoodFactsProduct({
      product: {
        product_name: "Knäckebröd",
        nutriments: { energy_100g: 1500 },
      },
    });
    expect(product?.kcal).toBe(358.5);
  });

  it("tar text som tal och gör konstiga värden till null", () => {
    const product = parseOpenFoodFactsProduct({
      product: {
        product_name: "Juice",
        nutriments: {
          "energy-kcal_100g": "45",
          proteins_100g: -1,
          carbohydrates_100g: "mycket",
        },
      },
    });
    expect(product).toMatchObject({
      kcal: 45,
      protein: null,
      carbs: null,
      fat: null,
    });
  });

  it("ger null när varan inte finns", () => {
    expect(parseOpenFoodFactsProduct({ status: 0 })).toBeNull();
    expect(parseOpenFoodFactsProduct({})).toBeNull();
    expect(parseOpenFoodFactsProduct("inte json")).toBeNull();
    expect(parseOpenFoodFactsProduct(null)).toBeNull();
  });

  it("ger null för en vara utan namn och utan värden", () => {
    expect(
      parseOpenFoodFactsProduct({
        product: { product_name: "  ", nutriments: {} },
      }),
    ).toBeNull();
  });

  it("kallar en vara utan namn men med värden Okänd vara", () => {
    expect(
      parseOpenFoodFactsProduct({
        product: { nutriments: { "energy-kcal_100g": 200 } },
      })?.name,
    ).toBe("Okänd vara");
  });

  it("kortar långa namn och tar bort extra mellanslag", () => {
    const product = parseOpenFoodFactsProduct({
      product: { product_name: `  Mjölk   ${"a".repeat(200)}` },
    });
    expect(product?.name.startsWith("Mjölk a")).toBe(true);
    expect(product?.name.length).toBe(120);
  });
});
