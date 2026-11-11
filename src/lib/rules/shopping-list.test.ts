import { describe, expect, it } from "vitest";

import {
  arrangeShoppingList,
  buildShoppingList,
  formatShoppingAmount,
  itemAmountLabel,
  remainingLabel,
  sourceLabel,
  type ShoppingIngredientInput,
  type ShoppingMenuEntry,
} from "@/lib/rules/shopping-list";

// ─── Testdata ────────────────────────────────────────────────────────────────

const havregryn = {
  ingredientId: "havregryn",
  name: "havregryn",
  unit: "dl",
  category: "skafferi",
  isStaple: false,
} as const;
const mjolk = {
  ingredientId: "mjolk",
  name: "mjölk",
  unit: "dl",
  category: "mejeri_agg",
  isStaple: false,
} as const;
const kanel = {
  ingredientId: "kanel",
  name: "kanel",
  unit: "efter_smak",
  category: "kryddor",
  isStaple: false,
} as const;
const vatten = {
  ingredientId: "vatten",
  name: "vatten",
  unit: "dl",
  category: "ovrigt",
  isStaple: true,
} as const;
const kyckling = {
  ingredientId: "kyckling",
  name: "kycklingfilé",
  unit: "g",
  category: "kott_fisk",
  isStaple: false,
} as const;
const avokado = {
  ingredientId: "avokado",
  name: "avokado",
  unit: "st",
  category: "frukt_gront",
  isStaple: false,
} as const;

function row(
  ingredient: Omit<ShoppingIngredientInput, "amount">,
  amount: string | null,
): ShoppingIngredientInput {
  return { ...ingredient, amount };
}

function entry(
  id: string,
  title: string,
  ingredients: ShoppingIngredientInput[],
  published = true,
): ShoppingMenuEntry {
  return { recipe: { id, title, published, ingredients } };
}

const kanelgrot = entry("kanelgrot", "Kanelgröt", [
  row(havregryn, "1"),
  row(mjolk, "1.5"),
  row(kanel, null),
  row(vatten, "2"),
]);
const overnightOats = entry("overnight", "Overnight oats", [
  row(havregryn, "0.75"),
  row(mjolk, "1"),
]);
const kycklingwok = entry("wok", "Kycklingwok", [row(kyckling, "150")]);

function item(list: ReturnType<typeof buildShoppingList>, id: string) {
  const found = list.items.find((i) => i.ingredientId === id);
  if (!found) throw new Error(`Ingen rad för ${id}`);
  return found;
}

// ─── buildShoppingList ───────────────────────────────────────────────────────

describe("buildShoppingList", () => {
  it("ger en tom lista för en tom meny", () => {
    expect(buildShoppingList([], [])).toEqual({
      items: [],
      unavailableRecipeCount: 0,
    });
  });

  it("räknar samma recept flera dagar flera gånger", () => {
    const list = buildShoppingList(Array(5).fill(kanelgrot), []);
    expect(item(list, "havregryn").computedAmount).toBe("5");
    expect(item(list, "mjolk").computedAmount).toBe("7.5");
    expect(item(list, "havregryn").sources).toEqual([
      { recipeId: "kanelgrot", title: "Kanelgröt", count: 5 },
    ]);
  });

  it("slår ihop samma ingrediens från flera recept till en rad", () => {
    const list = buildShoppingList([kanelgrot, overnightOats], []);
    const rader = list.items.filter((i) => i.ingredientId === "havregryn");
    expect(rader).toHaveLength(1);
    expect(rader[0].computedAmount).toBe("1.75");
    expect(rader[0].sources.map((s) => s.title)).toEqual([
      "Kanelgröt",
      "Overnight oats",
    ]);
  });

  it("räknar decimaler exakt (inga flyttalsfel)", () => {
    const tre = entry("a", "A", [row(mjolk, "0.1")]);
    const list = buildShoppingList([tre, tre, tre], []);
    expect(item(list, "mjolk").computedAmount).toBe("0.3");
  });

  it("visar efter smak en gång utan mängd", () => {
    const list = buildShoppingList([kanelgrot, kanelgrot], []);
    expect(list.items.filter((i) => i.ingredientId === "kanel")).toHaveLength(
      1,
    );
    expect(item(list, "kanel").computedAmount).toBeNull();
  });

  it("tar bort basvaror som vatten", () => {
    const list = buildShoppingList([kanelgrot], []);
    expect(list.items.map((i) => i.ingredientId)).not.toContain("vatten");
  });

  it("grupperar per kategori i inköpslistans ordning och sorterar på namn", () => {
    const list = buildShoppingList(
      [
        kanelgrot,
        kycklingwok,
        entry("sallad", "Sallad", [
          row({ ...avokado, ingredientId: "ag", name: "äpple" }, "1"),
          row(avokado, "0.5"),
        ]),
      ],
      [],
    );
    expect(list.items.map((i) => i.name)).toEqual([
      "avokado",
      "äpple", // Å, Ä, Ö sist (svensk ordning)
      "kycklingfilé",
      "mjölk",
      "havregryn",
      "kanel",
    ]);
  });

  it("tar inte med avpublicerade recept men räknar dem", () => {
    const borta = entry("borta", "Gammal gröt", [row(havregryn, "3")], false);
    const list = buildShoppingList([kanelgrot, borta, borta], []);
    expect(item(list, "havregryn").computedAmount).toBe("1");
    expect(list.unavailableRecipeCount).toBe(2);
  });

  it("lägger på användarens val", () => {
    const list = buildShoppingList(
      [kanelgrot],
      [
        {
          ingredientId: "havregryn",
          picked: true,
          atHome: false,
          customAmount: "2",
        },
        {
          ingredientId: "mjolk",
          picked: false,
          atHome: true,
          customAmount: null,
        },
      ],
    );
    expect(item(list, "havregryn")).toMatchObject({
      picked: true,
      atHome: false,
      computedAmount: "1",
      customAmount: "2",
    });
    expect(item(list, "mjolk")).toMatchObject({ picked: false, atHome: true });
    expect(item(list, "kanel")).toMatchObject({
      picked: false,
      atHome: false,
      customAmount: null,
    });
  });

  it("ignorerar val för ingredienser som inte är med i menyn", () => {
    const list = buildShoppingList(
      [kycklingwok],
      [
        {
          ingredientId: "havregryn",
          picked: true,
          atHome: false,
          customAmount: null,
        },
      ],
    );
    expect(list.items.map((i) => i.ingredientId)).toEqual(["kyckling"]);
  });

  it("ger efter smak ingen egen mängd", () => {
    const list = buildShoppingList(
      [kanelgrot],
      [
        {
          ingredientId: "kanel",
          picked: false,
          atHome: false,
          customAmount: "3",
        },
      ],
    );
    expect(item(list, "kanel").customAmount).toBeNull();
  });
});

// ─── arrangeShoppingList ─────────────────────────────────────────────────────

describe("arrangeShoppingList", () => {
  const { items } = buildShoppingList(
    [kanelgrot, kycklingwok],
    [
      {
        ingredientId: "kyckling",
        picked: true,
        atHome: false,
        customAmount: null,
      },
      {
        ingredientId: "mjolk",
        picked: false,
        atHome: true,
        customAmount: null,
      },
    ],
  );
  const arranged = arrangeShoppingList(items);

  it("lägger plockat och har hemma sist", () => {
    expect(arranged.done.map((i) => i.ingredientId)).toEqual([
      "kyckling",
      "mjolk",
    ]);
  });

  it("grupperar det som är kvar per kategori, utan tomma kategorier", () => {
    expect(
      arranged.groups.map((g) => [
        g.category,
        g.items.map((i) => i.ingredientId),
      ]),
    ).toEqual([
      ["skafferi", ["havregryn"]],
      ["kryddor", ["kanel"]],
    ]);
  });

  it("räknar hur mycket som är kvar", () => {
    expect(arranged.remaining).toBe(2);
    expect(arranged.total).toBe(4);
  });

  it("klarar en tom lista", () => {
    expect(arrangeShoppingList([])).toEqual({
      groups: [],
      done: [],
      remaining: 0,
      total: 0,
    });
  });
});

describe("remainingLabel", () => {
  it("säger hur många rader som är kvar", () => {
    expect(remainingLabel(12, 30)).toBe("12 av 30 kvar");
    expect(remainingLabel(0, 30)).toBe("Allt klart");
  });
});

// ─── Visning ─────────────────────────────────────────────────────────────────

describe("formatShoppingAmount", () => {
  it("visar dl, msk och tsk i halvor, avrundat uppåt", () => {
    expect(formatShoppingAmount("1.5", "dl")).toBe("1,5 dl");
    expect(formatShoppingAmount("1.25", "dl")).toBe("1,5 dl");
    expect(formatShoppingAmount("1.75", "dl")).toBe("2 dl");
    expect(formatShoppingAmount("0.2", "tsk")).toBe("0,5 tsk");
    expect(formatShoppingAmount("3", "msk")).toBe("3 msk");
  });

  it("visar gram och styck i hela tal, avrundat uppåt", () => {
    expect(formatShoppingAmount("350", "g")).toBe("350 g");
    expect(formatShoppingAmount("349.5", "g")).toBe("350 g");
    expect(formatShoppingAmount("1.5", "st")).toBe("2 st");
    expect(formatShoppingAmount("0.5", "st")).toBe("1 st");
  });

  it("skriver stora tal med mellanrum", () => {
    expect(formatShoppingAmount("1200", "g")).toBe("1 200 g");
  });

  it("ger null för efter smak", () => {
    expect(formatShoppingAmount(null, "efter_smak")).toBeNull();
  });
});

describe("itemAmountLabel", () => {
  it("visar den egna mängden som den skrevs", () => {
    expect(
      itemAmountLabel({
        unit: "dl",
        computedAmount: "7.5",
        customAmount: "1.25",
      }),
    ).toBe("1,25 dl");
  });

  it("visar annars den beräknade, avrundad", () => {
    expect(
      itemAmountLabel({
        unit: "dl",
        computedAmount: "1.75",
        customAmount: null,
      }),
    ).toBe("2 dl");
  });

  it("skriver efter smak", () => {
    expect(
      itemAmountLabel({
        unit: "efter_smak",
        computedAmount: null,
        customAmount: null,
      }),
    ).toBe("efter smak");
  });
});

describe("sourceLabel", () => {
  it("skriver antalet bara när receptet finns flera gånger", () => {
    expect(sourceLabel({ title: "Kanelgröt", count: 5 })).toBe("Kanelgröt ×5");
    expect(sourceLabel({ title: "Kanelgröt", count: 1 })).toBe("Kanelgröt");
  });
});
