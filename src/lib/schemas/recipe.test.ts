import { describe, expect, it } from "vitest";

import {
  MEALS,
  MEAL_LABELS,
  adminRecipeFilterSchema,
  mealFilterSchema,
  nutritionSchema,
  recipeSchema,
  updateRecipeSchema,
} from "@/lib/schemas/recipe";

const kanelgrot = {
  title: "Kanelgröt med kvarg och bär",
  slug: "kanelgrot-med-kvarg-och-bar",
  meal: "frukost",
  prepTimeMinutes: "10",
  instructions: "Koka gröten och toppa med kvarg och bär.",
  kcal: "280",
  protein: "22",
  carbs: "39",
  fat: "4",
  ingredients: [
    { ingredientId: "havregryn", amount: "1" },
    { ingredientId: "kanel", amount: "" },
  ],
};

describe("måltider", () => {
  it("har måltiderna i dagens ordning med etiketter som i v1, och kalla såser sist", () => {
    expect(MEALS).toEqual([
      "frukost",
      "mellanmal",
      "lunch_middag",
      "kvallsmat",
      "kall_sas",
    ]);
    expect(MEALS.map((meal) => MEAL_LABELS[meal])).toEqual([
      "Frukost",
      "Mellanmål",
      "Lunch/Middag",
      "Kvällsmat",
      "Kalla såser",
    ]);
  });
});

describe("nutritionSchema", () => {
  it("gör om formulärets text till heltal", () => {
    expect(
      nutritionSchema.parse({ kcal: "380", protein: "29", carbs: 40, fat: 9 }),
    ).toEqual({ kcal: 380, protein: 29, carbs: 40, fat: 9 });
  });

  it("underkänner ett tomt fält i stället för att spara 0", () => {
    const result = nutritionSchema.safeParse({
      kcal: "",
      protein: "29",
      carbs: "40",
      fat: "9",
    });
    expect(result.success).toBe(false);
  });

  it.each(["380,5", "-1", "3001"])("underkänner kcal %j", (kcal) => {
    const result = nutritionSchema.safeParse({
      kcal,
      protein: 0,
      carbs: 0,
      fat: 0,
    });
    expect(result.success).toBe(false);
  });
});

describe("recipeSchema", () => {
  it("godkänner ett recept och sätter opublicerat som standard", () => {
    const result = recipeSchema.parse(kanelgrot);
    expect(result).toMatchObject({
      meal: "frukost",
      prepTimeMinutes: 10,
      kcal: 280,
      published: false,
      ingredients: [
        { ingredientId: "havregryn", amount: "1", note: null },
        { ingredientId: "kanel", amount: null, note: null },
      ],
    });
  });

  it("underkänner en adress med versaler eller å, ä, ö", () => {
    expect(
      recipeSchema.safeParse({ ...kanelgrot, slug: "Kanelgröt" }).success,
    ).toBe(false);
  });

  it("underkänner ett recept utan ingredienser", () => {
    expect(
      recipeSchema.safeParse({ ...kanelgrot, ingredients: [] }).success,
    ).toBe(false);
  });

  it("underkänner samma ingrediens två gånger", () => {
    const result = recipeSchema.safeParse({
      ...kanelgrot,
      ingredients: [
        { ingredientId: "vatten", amount: "2" },
        { ingredientId: "vatten", amount: "1" },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("har ingen bild som standard och godkänner en uppladdad bild", () => {
    expect(recipeSchema.parse(kanelgrot).imageKey).toBeNull();
    const key = "Hn3kVb9XqL2pZy7RtA1cW8sFgD4mJ6uE0oKiNxYvBlQhPa5T";
    expect(recipeSchema.parse({ ...kanelgrot, imageKey: key }).imageKey).toBe(
      key,
    );
  });

  it("underkänner en bild som inte är en UploadThing-nyckel", () => {
    expect(
      recipeSchema.safeParse({
        ...kanelgrot,
        imageKey: "https://exempel.se/bild.jpg",
      }).success,
    ).toBe(false);
  });

  it("underkänner en måltid som inte finns", () => {
    expect(
      recipeSchema.safeParse({ ...kanelgrot, meal: "brunch" }).success,
    ).toBe(false);
  });
});

describe("mealFilterSchema", () => {
  it("släpper igenom en måltid", () => {
    expect(mealFilterSchema.parse("frukost")).toBe("frukost");
    expect(mealFilterSchema.parse("lunch_middag")).toBe("lunch_middag");
  });

  it("visar alla recept när filtret saknas", () => {
    expect(mealFilterSchema.parse(undefined)).toBeUndefined();
  });

  it("visar alla recept för ett okänt värde", () => {
    expect(mealFilterSchema.parse("middag")).toBeUndefined();
    expect(mealFilterSchema.parse("FRUKOST")).toBeUndefined();
    expect(mealFilterSchema.parse("")).toBeUndefined();
  });

  it("visar alla recept när ?maltid= finns flera gånger", () => {
    expect(mealFilterSchema.parse(["frukost", "kvallsmat"])).toBeUndefined();
  });
});

describe("updateRecipeSchema", () => {
  it("kräver id och ändrar aldrig publiceringen", () => {
    const result = updateRecipeSchema.parse({
      ...kanelgrot,
      id: "r1",
      published: true,
    });
    expect(result.id).toBe("r1");
    expect(result).not.toHaveProperty("published");
  });

  it("underkänner ett recept utan id", () => {
    expect(updateRecipeSchema.safeParse(kanelgrot).success).toBe(false);
  });
});

describe("adminRecipeFilterSchema", () => {
  it("läser sökning, måltid och status", () => {
    expect(
      adminRecipeFilterSchema.parse({
        search: " gröt ",
        meal: "frukost",
        status: "opublicerat",
      }),
    ).toEqual({ search: "gröt", meal: "frukost", status: "opublicerat" });
  });

  it("ignorerar tomma, okända och upprepade värden", () => {
    expect(
      adminRecipeFilterSchema.parse({
        search: "  ",
        meal: ["frukost", "lunch_middag"],
        status: "raderat",
      }),
    ).toEqual({ search: undefined, meal: undefined, status: undefined });
  });

  it("visar alla recept utan filter", () => {
    expect(adminRecipeFilterSchema.parse({})).toEqual({
      search: undefined,
      meal: undefined,
      status: undefined,
    });
  });
});
