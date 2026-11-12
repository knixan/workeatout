import { describe, expect, it } from "vitest";

import {
  arrangeShoppingList,
  buildShoppingList,
  formatShoppingAmount,
  isItemAtHome,
  isItemDone,
  isItemPicked,
  itemAmountLabel,
  missingAmount,
  missingAmountLabel,
  shownAmount,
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
          doneAmount: null,
        },
        {
          ingredientId: "mjolk",
          picked: false,
          atHome: true,
          customAmount: null,
          doneAmount: null,
        },
      ],
    );
    expect(item(list, "havregryn")).toMatchObject({
      picked: true,
      atHome: false,
      computedAmount: "1",
      customAmount: "2",
      doneAmount: null,
    });
    expect(item(list, "mjolk")).toMatchObject({ picked: false, atHome: true });
    expect(item(list, "kanel")).toMatchObject({
      picked: false,
      atHome: false,
      customAmount: null,
      doneAmount: null,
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
          doneAmount: null,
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
          doneAmount: null,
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
        doneAmount: null,
      },
      {
        ingredientId: "mjolk",
        picked: false,
        atHome: true,
        customAmount: null,
        doneAmount: null,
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

// ─── Mängden ökar efter avbockning (#53) ─────────────────────────────────────

describe("en avbockad rad vars mängd ändras", () => {
  const frukost = entry("frukost", "Gröt", [row(havregryn, "40")]);
  const gram = { ...havregryn, unit: "g" } as const;
  const grot = entry("grot", "Gröt", [row(gram, "40")]);

  function picked(
    doneAmount: string | null,
    customAmount: string | null = null,
  ) {
    return [
      {
        ingredientId: "havregryn",
        picked: true,
        atHome: false,
        customAmount,
        doneAmount,
      },
    ];
  }

  it("är klar när mängden är oförändrad", () => {
    const list = buildShoppingList(Array(3).fill(grot), picked("120"));
    const havre = item(list, "havregryn");
    expect(isItemDone(havre)).toBe(true);
    expect(isItemPicked(havre)).toBe(true);
    expect(missingAmount(havre)).toBeNull();
  });

  it("är klar när mängden minskar", () => {
    const list = buildShoppingList(Array(2).fill(grot), picked("120"));
    expect(isItemDone(item(list, "havregryn"))).toBe(true);
  });

  it("är inte klar när mängden ökar, och visar det som fattas", () => {
    // 3 frukostar bockades av (120 g), sedan 2 till → 200 g.
    const list = buildShoppingList(Array(5).fill(grot), picked("120"));
    const havre = item(list, "havregryn");
    expect(havre.picked).toBe(true); // valet ligger kvar …
    expect(isItemDone(havre)).toBe(false); // … men raden är inte klar
    expect(isItemPicked(havre)).toBe(false);
    expect(missingAmount(havre)).toBe("80");
    expect(missingAmountLabel(havre)).toBe("80 g till");
    expect(arrangeShoppingList(list.items).remaining).toBe(1);
  });

  it("gäller också har hemma", () => {
    const list = buildShoppingList(Array(5).fill(grot), [
      {
        ingredientId: "havregryn",
        picked: false,
        atHome: true,
        customAmount: null,
        doneAmount: "120",
      },
    ]);
    const havre = item(list, "havregryn");
    expect(isItemDone(havre)).toBe(false);
    expect(isItemAtHome(havre)).toBe(false);
    expect(missingAmountLabel(havre)).toBe("80 g till");
  });

  it("jämför den visade mängden, så att en ökning som inte syns inte räknas", () => {
    // Bockad vid 1,25 dl (visas 1,5 dl), nu 1,4 dl – visas också 1,5 dl.
    const list = buildShoppingList(
      [entry("a", "A", [row(havregryn, "1.4")])],
      picked("1.5"),
    );
    expect(isItemDone(item(list, "havregryn"))).toBe(true);
  });

  it("visar det som fattas i halvor för dl", () => {
    const list = buildShoppingList(
      [entry("a", "A", [row(havregryn, "2.25")])],
      picked("1.5"),
    );
    expect(missingAmountLabel(item(list, "havregryn"))).toBe("1 dl till");
  });

  it("utgår från den egna mängden när det finns en", () => {
    const menu = Array(5).fill(grot); // 200 g beräknat
    expect(
      isItemDone(
        item(buildShoppingList(menu, picked("150", "150")), "havregryn"),
      ),
    ).toBe(true);
    const larger = item(
      buildShoppingList(menu, picked("150", "250")),
      "havregryn",
    );
    expect(missingAmountLabel(larger)).toBe("100 g till");
  });

  it("efter smak är klar oavsett", () => {
    const list = buildShoppingList(Array(3).fill(kanelgrot), [
      {
        ingredientId: "kanel",
        picked: true,
        atHome: false,
        customAmount: null,
        doneAmount: "5",
      },
    ]);
    const kanelRad = item(list, "kanel");
    expect(kanelRad.doneAmount).toBeNull();
    expect(isItemDone(kanelRad)).toBe(true);
    expect(missingAmountLabel(kanelRad)).toBeNull();
  });

  it("en bock utan sparad mängd räknas som klar", () => {
    const list = buildShoppingList(Array(5).fill(grot), picked(null));
    expect(isItemDone(item(list, "havregryn"))).toBe(true);
  });

  it("en vara som försvann ur menyn och kommer tillbaka jämförs med mängden då", () => {
    // Bockad vid 120 g, receptet togs bort och lades tillbaka två gånger.
    const tillbaka = buildShoppingList([grot, grot], picked("120"));
    expect(isItemDone(item(tillbaka, "havregryn"))).toBe(true);
    const mer = buildShoppingList(Array(4).fill(grot), picked("120"));
    expect(missingAmountLabel(item(mer, "havregryn"))).toBe("40 g till");
  });

  it("en rad som inte är bockad saknar inget", () => {
    const list = buildShoppingList(
      [frukost],
      [
        {
          ingredientId: "havregryn",
          picked: false,
          atHome: false,
          customAmount: null,
          doneAmount: "1",
        },
      ],
    );
    expect(missingAmount(item(list, "havregryn"))).toBeNull();
  });
});

describe("shownAmount", () => {
  it("avrundar den beräknade uppåt som den visas", () => {
    expect(
      shownAmount({ unit: "dl", computedAmount: "1.25", customAmount: null }),
    ).toBe("1.5");
    expect(
      shownAmount({ unit: "g", computedAmount: "349.2", customAmount: null }),
    ).toBe("350");
  });

  it("tar den egna mängden som den skrevs", () => {
    expect(
      shownAmount({ unit: "dl", computedAmount: "7.5", customAmount: "1.25" }),
    ).toBe("1.25");
  });

  it("ger null för efter smak", () => {
    expect(
      shownAmount({
        unit: "efter_smak",
        computedAmount: null,
        customAmount: null,
      }),
    ).toBeNull();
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
