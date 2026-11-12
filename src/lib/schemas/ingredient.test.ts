import { describe, expect, it } from "vitest";

import {
  INGREDIENT_CATEGORIES,
  INGREDIENT_CATEGORY_LABELS,
  PORTION_ROLES,
  PORTION_ROLE_DESCRIPTIONS,
  PORTION_ROLE_LABELS,
  UNITS,
  UNIT_LABELS,
  amountSchema,
  checkAmountForUnit,
  ingredientSchema,
  ingredientSearchSchema,
  normalizeIngredientName,
  portionRoleFilterSchema,
  recipeIngredientSchema,
  updateIngredientSchema,
} from "@/lib/schemas/ingredient";

describe("enheter och kategorier", () => {
  it("har de fasta enheterna i rätt ordning", () => {
    expect(UNITS).toEqual(["g", "dl", "st", "msk", "tsk", "efter_smak"]);
    expect(UNIT_LABELS.efter_smak).toBe("efter smak");
  });

  it("har en etikett för varje kategori", () => {
    for (const category of INGREDIENT_CATEGORIES) {
      expect(INGREDIENT_CATEGORY_LABELS[category]).toBeTruthy();
    }
  });

  it("börjar inköpslistan med frukt & grönt och slutar med övrigt", () => {
    expect(INGREDIENT_CATEGORIES[0]).toBe("frukt_gront");
    expect(INGREDIENT_CATEGORIES.at(-1)).toBe("ovrigt");
  });
});

describe("roller vid större portioner", () => {
  it("har kolhydrat, protein och fast med etikett och förklaring", () => {
    expect(PORTION_ROLES).toEqual(["kolhydrat", "protein", "fast"]);
    for (const role of PORTION_ROLES) {
      expect(PORTION_ROLE_LABELS[role]).toBeTruthy();
      expect(PORTION_ROLE_DESCRIPTIONS[role]).toBeTruthy();
    }
  });

  it("filtret (?roll=) godkänner en roll och ignorerar allt annat", () => {
    expect(portionRoleFilterSchema.parse("protein")).toBe("protein");
    expect(portionRoleFilterSchema.parse("fett")).toBeUndefined();
    expect(portionRoleFilterSchema.parse(["protein", "fast"])).toBeUndefined();
    expect(portionRoleFilterSchema.parse(undefined)).toBeUndefined();
  });
});

describe("normalizeIngredientName", () => {
  it("trimmar, slår ihop mellanslag och gör om till gemener", () => {
    expect(normalizeIngredientName("  Grekisk   Yoghurt 0–2 % ")).toBe(
      "grekisk yoghurt 0–2 %",
    );
  });

  it("gör om å, ä och ö till gemener", () => {
    expect(normalizeIngredientName("ÄGGVITA")).toBe("äggvita");
  });
});

describe("ingredientSchema", () => {
  it("godkänner en ingrediens och normaliserar namnet", () => {
    const result = ingredientSchema.parse({
      name: " Havregryn ",
      unit: "dl",
      category: "skafferi",
    });
    expect(result).toEqual({
      name: "havregryn",
      unit: "dl",
      category: "skafferi",
      isStaple: false,
      portionRole: "fast",
    });
  });

  it("tar emot en roll vid större portioner", () => {
    const result = ingredientSchema.parse({
      name: "ris",
      unit: "g",
      category: "skafferi",
      portionRole: "kolhydrat",
    });
    expect(result.portionRole).toBe("kolhydrat");
  });

  it("underkänner en roll som inte finns", () => {
    const result = ingredientSchema.safeParse({
      name: "ris",
      unit: "g",
      category: "skafferi",
      portionRole: "fett",
    });
    expect(result.success).toBe(false);
  });

  it("underkänner ett namn som bara är mellanslag", () => {
    const result = ingredientSchema.safeParse({
      name: "   ",
      unit: "g",
      category: "skafferi",
    });
    expect(result.success).toBe(false);
  });

  it("underkänner en enhet som inte finns", () => {
    const result = ingredientSchema.safeParse({
      name: "mjölk",
      unit: "ml",
      category: "mejeri_agg",
    });
    expect(result.success).toBe(false);
  });
});

describe("updateIngredientSchema", () => {
  it("kräver id:t", () => {
    const input = { name: "havregryn", unit: "dl", category: "skafferi" };
    expect(updateIngredientSchema.safeParse(input).success).toBe(false);
    expect(
      updateIngredientSchema.parse({ ...input, id: "abc", isStaple: true }),
    ).toEqual({ ...input, id: "abc", isStaple: true, portionRole: "fast" });
  });

  it("normaliserar namnet även vid ändring, så att dubbletter fångas", () => {
    const result = updateIngredientSchema.parse({
      id: "abc",
      name: "  HAVREGRYN  ",
      unit: "dl",
      category: "skafferi",
    });
    expect(result.name).toBe("havregryn");
  });
});

describe("ingredientSearchSchema", () => {
  it("normaliserar sökningen som namnen", () => {
    expect(ingredientSearchSchema.parse("  Grekisk   YOGHURT ")).toBe(
      "grekisk yoghurt",
    );
  });

  it.each([undefined, "", "   ", ["a", "b"], "x".repeat(81)])(
    "ger ingen sökning för %j",
    (value) => {
      expect(ingredientSearchSchema.parse(value)).toBeUndefined();
    },
  );
});

describe("amountSchema", () => {
  it("godkänner decimalkomma och ger en sträng med punkt", () => {
    expect(amountSchema.parse("1,5")).toBe("1.5");
  });

  it("godkänner tal från kod", () => {
    expect(amountSchema.parse(150)).toBe("150");
  });

  it("tar bort onödiga nollor", () => {
    expect(amountSchema.parse("0,50")).toBe("0.5");
  });

  it.each(["0", "-1", "abc", "1,555", "1/2", "", "10000"])(
    "underkänner %j",
    (value) => {
      expect(amountSchema.safeParse(value).success).toBe(false);
    },
  );
});

describe("recipeIngredientSchema", () => {
  it("gör ett tomt mängdfält till null", () => {
    const result = recipeIngredientSchema.parse({
      ingredientId: "kanel",
      amount: "",
      note: "  ",
    });
    expect(result).toEqual({ ingredientId: "kanel", amount: null, note: null });
  });

  it("behåller anteckningen", () => {
    const result = recipeIngredientSchema.parse({
      ingredientId: "blabar",
      amount: "100",
      note: "eller hallon",
    });
    expect(result.note).toBe("eller hallon");
  });
});

describe("checkAmountForUnit", () => {
  it("godkänner efter smak utan mängd", () => {
    expect(checkAmountForUnit("efter_smak", null)).toBeNull();
  });

  it("underkänner efter smak med mängd", () => {
    expect(checkAmountForUnit("efter_smak", "1")).toBe(
      "Efter smak har ingen mängd",
    );
  });

  it("kräver en mängd för övriga enheter", () => {
    expect(checkAmountForUnit("dl", null)).toBe("Skriv en mängd i dl");
    expect(checkAmountForUnit("g", "150")).toBeNull();
  });
});
