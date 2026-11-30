import { describe, expect, it } from "vitest";

import {
  absoluteUrl,
  ingredientText,
  isoDuration,
  recipeDescription,
  recipeJsonLd,
  serializeJsonLd,
  SITE_URL,
  type RecipeForSeo,
} from "@/lib/rules/seo";

const recept: RecipeForSeo = {
  title: "Kanelgröt med kvarg",
  meal: "frukost",
  prepTimeMinutes: 10,
  imageUrl: "https://abc.ufs.sh/f/bild",
  kcal: 280,
  protein: 22,
  carbs: 39,
  fat: 4,
  instructions: "Koka havregrynen.\n\nRör ner kanel.",
  ingredients: [
    { name: "havregryn", unit: "dl", amount: "1.5", note: null },
    { name: "kanel", unit: "efter_smak", amount: null, note: null },
  ],
};

describe("isoDuration", () => {
  it("skriver minuter och timmar enligt ISO 8601", () => {
    expect(isoDuration(10)).toBe("PT10M");
    expect(isoDuration(60)).toBe("PT1H");
    expect(isoDuration(75)).toBe("PT1H15M");
  });

  it("stoppar en ogiltig tid", () => {
    expect(() => isoDuration(0)).toThrow(RangeError);
  });
});

describe("SITE_URL", () => {
  it("är den riktiga domänen, med https och www", () => {
    expect(SITE_URL).toBe("https://www.workeatout.se");
    expect(absoluteUrl("/recept/kanelgrot", SITE_URL)).toBe(
      "https://www.workeatout.se/recept/kanelgrot",
    );
  });
});

describe("absoluteUrl", () => {
  it("gör en sökväg till en hel adress", () => {
    expect(absoluteUrl("/recept", "https://workeatout.se")).toBe(
      "https://workeatout.se/recept",
    );
  });
});

describe("ingredientText", () => {
  it("skriver mängd, namn och det som står efter", () => {
    expect(ingredientText(recept.ingredients[0])).toBe("1,5 dl havregryn");
    expect(ingredientText(recept.ingredients[1])).toBe("kanel (efter smak)");
  });
});

describe("recipeDescription", () => {
  it("nämner måltid, ungefärliga kcal och ingredienser", () => {
    expect(recipeDescription(recept)).toBe(
      "Kanelgröt med kvarg: recept till frukost, ca 280 kcal per portion. Med havregryn, kanel.",
    );
  });
});

describe("recipeJsonLd", () => {
  it("ger ett schema.org-recept med steg och näringsvärden", () => {
    const data = recipeJsonLd(recept, "https://workeatout.se/recept/x");
    expect(data["@type"]).toBe("Recipe");
    expect(data.image).toEqual(["https://abc.ufs.sh/f/bild"]);
    expect(data.totalTime).toBe("PT10M");
    expect(data.nutrition.calories).toBe("280 kcal");
    expect(data.recipeIngredient).toEqual([
      "1,5 dl havregryn",
      "kanel (efter smak)",
    ]);
    expect(data.recipeInstructions).toEqual([
      { "@type": "HowToStep", text: "Koka havregrynen." },
      { "@type": "HowToStep", text: "Rör ner kanel." },
    ]);
  });

  it("utelämnar bilden när receptet saknar en", () => {
    const data = recipeJsonLd({ ...recept, imageUrl: null }, "https://x.se");
    expect("image" in data).toBe(false);
  });
});

describe("serializeJsonLd", () => {
  it("kan inte avsluta script-taggen", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ name: "</script><script>alert(1)" });
  });
});
