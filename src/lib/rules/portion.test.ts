import { describe, expect, it } from "vitest";

import {
  MAX_FACTOR,
  portionFactors,
  scaleAmount,
  scaleNutrition,
  scaleRecipe,
  scaledKcal,
} from "@/lib/rules/portion";
import { buildShoppingList } from "@/lib/rules/shopping-list";
import type { PortionRole, Unit } from "@/lib/schemas/ingredient";

// En frukost på 330 kcal = 1/5 av en standarddag (1 650 kcal). Nivån "större"
// (+500 kcal per dag) ger den +100 kcal: ca 67 kcal kolhydrater (16,7 g) och
// ca 33 kcal protein (8,3 g).
const breakfast = {
  kcal: 330,
  protein: 30,
  carbs: 40,
  fat: 8,
};

function row(portionRole: PortionRole, unit: Unit, amount: string | null) {
  return { portionRole, unit, amount };
}

const breakfastRecipe = {
  ...breakfast,
  title: "Kvarggröt",
  ingredients: [
    { name: "havregryn", ...row("kolhydrat", "g", "40") },
    { name: "lättkvarg", ...row("protein", "g", "150") },
    { name: "ägg", ...row("protein", "st", "1") },
    { name: "blåbär", ...row("fast", "g", "50") },
    { name: "kanel", ...row("fast", "efter_smak", null) },
  ],
};

describe("portionFactors", () => {
  it("standard ändrar ingenting", () => {
    expect(
      portionFactors(breakfast, ["kolhydrat", "protein"], "standard"),
    ).toEqual({ kolhydrat: 1, protein: 1, fast: 1 });
  });

  it("fördelar påslaget 2/3 på kolhydrater och 1/3 på protein", () => {
    const factors = portionFactors(
      breakfast,
      ["kolhydrat", "protein"],
      "storre",
    );
    expect(factors.kolhydrat).toBeCloseTo(1 + 16.667 / 40, 3);
    expect(factors.protein).toBeCloseTo(1 + 8.333 / 30, 3);
    expect(factors.fast).toBe(1);
  });

  it("större nivå ger större faktor", () => {
    const roles: PortionRole[] = ["kolhydrat", "protein"];
    const storre = portionFactors(breakfast, roles, "storre");
    const storst = portionFactors(breakfast, roles, "storst");
    expect(storst.kolhydrat).toBeGreaterThan(storre.kolhydrat);
    expect(storst.protein).toBeGreaterThan(storre.protein);
  });

  it("lägger allt på proteinet när receptet saknar kolhydratingredienser", () => {
    const factors = portionFactors(breakfast, ["protein", "fast"], "storre");
    expect(factors.kolhydrat).toBe(1);
    expect(factors.protein).toBeCloseTo(1 + 25 / 30, 3);
  });

  it("lägger allt på kolhydraterna när receptet saknar proteiningredienser", () => {
    const factors = portionFactors(breakfast, ["kolhydrat"], "storre");
    expect(factors.kolhydrat).toBeCloseTo(1 + 25 / 40, 3);
    expect(factors.protein).toBe(1);
  });

  it("ändrar ingenting i ett recept med bara fasta ingredienser (t.ex. en sås)", () => {
    expect(portionFactors(breakfast, ["fast"], "storst")).toEqual({
      kolhydrat: 1,
      protein: 1,
      fast: 1,
    });
  });

  it("skalar inte ett makro som nästan saknas", () => {
    const factors = portionFactors(
      { ...breakfast, carbs: 2 },
      ["kolhydrat", "protein"],
      "storre",
    );
    expect(factors.kolhydrat).toBe(1);
    expect(factors.protein).toBeCloseTo(1 + 25 / 30, 3);
  });

  it(`skalar aldrig mer än ${MAX_FACTOR} gånger`, () => {
    const factors = portionFactors(
      { kcal: 600, protein: 5, carbs: 5, fat: 30 },
      ["kolhydrat", "protein"],
      "storst",
    );
    expect(factors.kolhydrat).toBe(MAX_FACTOR);
    expect(factors.protein).toBe(MAX_FACTOR);
  });
});

describe("scaleNutrition", () => {
  it("räknar ny kcal från de nya grammen (4 kcal per g), fettet är detsamma", () => {
    const factors = portionFactors(
      breakfast,
      ["kolhydrat", "protein"],
      "storre",
    );
    // 40 → 57 g kolhydrater, 30 → 38 g protein: 330 + 17·4 + 8·4 = 430.
    expect(scaleNutrition(breakfast, factors)).toEqual({
      kcal: 430,
      protein: 38,
      carbs: 57,
      fat: 8,
    });
  });

  it("påslaget per recept följer receptets andel av dagen", () => {
    const roles: PortionRole[] = ["kolhydrat", "protein"];
    expect(scaledKcal(breakfast, roles, "storre") - breakfast.kcal).toBe(100);
  });
});

describe("scaleAmount", () => {
  it("avrundar gram till femtal", () => {
    expect(scaleAmount("40", "g", 1.4167)).toBe("55");
  });

  it("avrundar små grammängder till hela gram", () => {
    expect(scaleAmount("10", "g", 1.33)).toBe("13");
  });

  it("avrundar ägg till hela eller halva", () => {
    expect(scaleAmount("1", "st", 1.28)).toBe("1.5");
    expect(scaleAmount("2", "st", 1.2)).toBe("2.5");
    expect(scaleAmount("2", "st", 1.4)).toBe("3");
  });

  it("avrundar dl till kvartar och skedar till halvor", () => {
    expect(scaleAmount("1.5", "dl", 1.3)).toBe("2");
    expect(scaleAmount("1", "dl", 1.3)).toBe("1.25");
    expect(scaleAmount("1", "msk", 1.3)).toBe("1.5");
  });

  it("blir aldrig mindre än receptets mängd", () => {
    expect(scaleAmount("1", "st", 1.1)).toBe("1");
    expect(scaleAmount("40", "g", 1.01)).toBe("40");
  });

  it("lämnar efter smak och faktor 1 orörda", () => {
    expect(scaleAmount(null, "efter_smak", 2)).toBeNull();
    expect(scaleAmount("1.5", "dl", 1)).toBe("1.5");
  });
});

describe("scaleRecipe", () => {
  it("standard ger tillbaka samma recept", () => {
    expect(scaleRecipe(breakfastRecipe, "standard")).toBe(breakfastRecipe);
  });

  it("skalar kolhydrat och protein men inte de fasta ingredienserna", () => {
    const scaled = scaleRecipe(breakfastRecipe, "storre");
    expect(scaled.title).toBe("Kvarggröt");
    expect(scaled.kcal).toBe(430);
    expect(
      scaled.ingredients.map(({ name, amount }) => [name, amount]),
    ).toEqual([
      ["havregryn", "55"],
      ["lättkvarg", "190"],
      ["ägg", "1.5"],
      ["blåbär", "50"],
      ["kanel", null],
    ]);
  });

  it("inköpslistan summerar de skalade mängderna", () => {
    const scaled = scaleRecipe(breakfastRecipe, "storre");
    const entry = {
      recipe: {
        id: "r1",
        title: scaled.title,
        published: true,
        ingredients: scaled.ingredients.map((ingredient) => ({
          ingredientId: ingredient.name,
          name: ingredient.name,
          unit: ingredient.unit,
          category: "skafferi" as const,
          isStaple: false,
          amount: ingredient.amount,
        })),
      },
    };
    // Samma frukost fem dagar: 5 × 55 g havregryn och 5 × 1,5 ägg.
    const { items } = buildShoppingList(
      Array.from({ length: 5 }, () => entry),
      [],
    );
    const amountOf = (name: string) =>
      items.find((item) => item.name === name)?.computedAmount;
    expect(amountOf("havregryn")).toBe("275");
    expect(amountOf("ägg")).toBe("7.5");
    expect(amountOf("blåbär")).toBe("250");
  });
});
