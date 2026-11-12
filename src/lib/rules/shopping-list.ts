// Inköpslistan: räknas fram ur menyns recept varje gång – den lagras inte.
// En rad per ingrediens för alla dagar, grupperad per kategori. Det enda som
// sparas är användarens val per ingrediens (plockad, har hemma, egen mängd och
// mängden när raden bockades av), och de läggs på här. Rena funktioner – ingen databas. Används både på
// servern (servicen) och i klienten (listan räknar om ordningen direkt när
// en rad bockas av, med useOptimistic).
import {
  INGREDIENT_CATEGORIES,
  UNIT_LABELS,
  Unit,
  type IngredientCategory,
} from "@/lib/schemas/ingredient";

/** En ingrediens i ett recept, som servicen hämtar den. */
export type ShoppingIngredientInput = {
  ingredientId: string;
  name: string;
  unit: Unit;
  category: IngredientCategory;
  /** Basvara (t.ex. vatten) – kommer inte med i listan. */
  isStaple: boolean;
  /** I ingrediensens enhet, med punkt ("1.5") som Prismas Decimal. Null för efter smak. */
  amount: string | null;
};

/** Ett recept på en plats i menyn. Samma recept flera dagar = flera poster. */
export type ShoppingMenuEntry = {
  recipe: {
    id: string;
    title: string;
    /** Avpublicerade recept ligger kvar i menyn men kommer inte med i listan. */
    published: boolean;
    ingredients: ShoppingIngredientInput[];
  };
};

/** Användarens val för en ingrediens (tabellen ShoppingItemState). */
export type ShoppingItemStateInput = {
  ingredientId: string;
  picked: boolean;
  atHome: boolean;
  /** Egen mängd med punkt ("2"), eller null = den beräknade. */
  customAmount: string | null;
  /** Mängden som visades när raden bockades av (shownAmount), eller null. */
  doneAmount: string | null;
};

/** Ett recept som raden kommer från: "Kanelgröt ×5". */
export type ShoppingItemSource = {
  recipeId: string;
  title: string;
  /** Hur många gånger receptet ligger i menyn. */
  count: number;
};

/** En rad i inköpslistan. */
export type ShoppingItem = {
  ingredientId: string;
  name: string;
  unit: Unit;
  category: IngredientCategory;
  /**
   * Summan ur menyn, exakt och oavrundad ("7.5"). Null för efter smak.
   * Avrundas bara när den visas (formatShoppingAmount).
   */
  computedAmount: string | null;
  /** Användarens egen mängd – ersätter den beräknade. */
  customAmount: string | null;
  sources: ShoppingItemSource[];
  /** Sparade val. Om raden är klar avgör isItemDone – mängden kan ha ökat. */
  picked: boolean;
  atHome: boolean;
  /** Mängden som visades när raden bockades av (shownAmount), eller null. */
  doneAmount: string | null;
};

export type ShoppingList = {
  items: ShoppingItem[];
  /** Recept i menyn som inte finns längre (avpublicerade) – inte med i listan. */
  unavailableRecipeCount: number;
};

/** Svensk ordning, så att Å, Ä och Ö hamnar sist. */
const byName = new Intl.Collator("sv-SE").compare;

/**
 * Mängder summeras i hundradelar (heltal), inte som JS-tal – annars blir
 * 0,1 + 0,2 dl = 0,30000000000000004 dl. Kolumnen har två decimaler.
 */
function toHundredths(amount: string): number {
  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`Ogiltig mängd: ${amount}`);
  }
  return Math.round(value * 100);
}

function fromHundredths(hundredths: number): string {
  return String(hundredths / 100);
}

/**
 * Bygger inköpslistan ur menyns recept: en rad per ingrediens med total mängd
 * i ingrediensens enhet. Samma recept flera dagar räknas flera gånger.
 * Basvaror tas bort, _efter smak_ blir en rad utan mängd. Användarens val
 * läggs på – val för ingredienser som inte finns i menyn längre ignoreras.
 * Raderna är sorterade per kategori (inköpslistans ordning) och namn.
 */
export function buildShoppingList(
  entries: ShoppingMenuEntry[],
  states: ShoppingItemStateInput[],
): ShoppingList {
  const rows = new Map<
    string,
    {
      ingredient: ShoppingIngredientInput;
      hundredths: number;
      sources: Map<string, ShoppingItemSource>;
    }
  >();
  let unavailableRecipeCount = 0;

  for (const { recipe } of entries) {
    if (!recipe.published) {
      unavailableRecipeCount += 1;
      continue;
    }
    for (const ingredient of recipe.ingredients) {
      if (ingredient.isStaple) {
        continue;
      }
      let row = rows.get(ingredient.ingredientId);
      if (!row) {
        row = { ingredient, hundredths: 0, sources: new Map() };
        rows.set(ingredient.ingredientId, row);
      }
      if (ingredient.unit !== Unit.efter_smak && ingredient.amount !== null) {
        row.hundredths += toHundredths(ingredient.amount);
      }
      const source = row.sources.get(recipe.id);
      if (source) {
        source.count += 1;
      } else {
        row.sources.set(recipe.id, {
          recipeId: recipe.id,
          title: recipe.title,
          count: 1,
        });
      }
    }
  }

  const stateById = new Map(states.map((state) => [state.ingredientId, state]));

  const items = [...rows.values()].map(
    ({ ingredient, hundredths, sources }): ShoppingItem => {
      const state = stateById.get(ingredient.ingredientId);
      const tasteOnly = ingredient.unit === Unit.efter_smak;
      return {
        ingredientId: ingredient.ingredientId,
        name: ingredient.name,
        unit: ingredient.unit,
        category: ingredient.category,
        computedAmount: tasteOnly ? null : fromHundredths(hundredths),
        // Efter smak har ingen mängd – inte heller en egen.
        customAmount: tasteOnly ? null : (state?.customAmount ?? null),
        sources: [...sources.values()].sort(
          (a, b) => b.count - a.count || byName(a.title, b.title),
        ),
        picked: state?.picked ?? false,
        atHome: state?.atHome ?? false,
        doneAmount: tasteOnly ? null : (state?.doneAmount ?? null),
      };
    },
  );

  return { items: sortItems(items), unavailableRecipeCount };
}

/** Kategoriernas ordning (som en runda i affären), sedan namn. */
function sortItems(items: ShoppingItem[]): ShoppingItem[] {
  const categoryOrder = (category: IngredientCategory) =>
    INGREDIENT_CATEGORIES.indexOf(category);
  return [...items].sort(
    (a, b) =>
      categoryOrder(a.category) - categoryOrder(b.category) ||
      byName(a.name, b.name),
  );
}

type ItemAmounts = Pick<
  ShoppingItem,
  "unit" | "computedAmount" | "customAmount"
>;
type ItemDoneState = ItemAmounts &
  Pick<ShoppingItem, "picked" | "atHome" | "doneAmount">;

/**
 * Hur mycket som fattas sedan raden bockades av: mängden som visas nu minus
 * mängden som visades då, med punkt ("80"). Null om inget fattas – raden är
 * inte avbockad, mängden är densamma eller mindre, efter smak, eller en bock
 * utan sparad mängd. Jämför det som visas (avrundat), så att en ökning som
 * inte syns på raden (120,2 → 120,6 g, båda "121 g") inte väcker raden.
 */
export function missingAmount(item: ItemDoneState): string | null {
  if (!(item.picked || item.atHome) || item.doneAmount === null) {
    return null;
  }
  const shown = shownAmount(item);
  if (shown === null) {
    return null;
  }
  const missing = toHundredths(shown) - toHundredths(item.doneAmount);
  return missing > 0 ? fromHundredths(missing) : null;
}

/**
 * Raden är klar: plockad eller finns hemma – och mängden har inte ökat
 * sedan dess. En ökning (fler dagar i menyn, en större egen mängd) gör raden
 * till en vara att handla igen, med det som fattas ("80 g till").
 */
export function isItemDone(item: ItemDoneState): boolean {
  return (item.picked || item.atHome) && missingAmount(item) === null;
}

/** Plockad och inget fattas – bocken på raden. */
export function isItemPicked(item: ItemDoneState): boolean {
  return item.picked && missingAmount(item) === null;
}

/** Har hemma och inget fattas – reglaget i detaljerna. */
export function isItemAtHome(item: ItemDoneState): boolean {
  return item.atHome && missingAmount(item) === null;
}

export type ShoppingCategoryGroup = {
  category: IngredientCategory;
  items: ShoppingItem[];
};

export type ArrangedShoppingList = {
  /** Det som är kvar att handla, per kategori. Tomma kategorier tas inte med. */
  groups: ShoppingCategoryGroup[];
  /** Plockat och har hemma – sist, i samma ordning som listan. */
  done: ShoppingItem[];
  /** Antal rader kvar att handla – "12 av 30 kvar". */
  remaining: number;
  total: number;
};

/**
 * Ordningen på skärmen: det som är kvar per kategori överst, det som är
 * plockat eller finns hemma sist. Raderna ska redan vara sorterade (som
 * buildShoppingList ger dem).
 */
export function arrangeShoppingList(
  items: ShoppingItem[],
): ArrangedShoppingList {
  const left = items.filter((item) => !isItemDone(item));
  const groups = INGREDIENT_CATEGORIES.map((category) => ({
    category,
    items: left.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);

  return {
    groups,
    done: items.filter(isItemDone),
    remaining: left.length,
    total: items.length,
  };
}

/** "12 av 30 kvar", eller "Allt klart" när inget är kvar. */
export function remainingLabel(remaining: number, total: number): string {
  return remaining === 0 ? "Allt klart" : `${remaining} av ${total} kvar`;
}

// ─── Visning ─────────────────────────────────────────────────────────────────

/** Svenska tal: decimalkomma. */
const amountFormat = new Intl.NumberFormat("sv-SE", {
  maximumFractionDigits: 2,
});

/**
 * Hur noga mängden visas, i hundradelar. Avrundas uppåt – hellre lite för
 * mycket än för lite i affären. Gram och styck i hela tal (en halv avokado
 * blir 1 st), dl, msk och tsk i halvor (1,5 dl).
 */
const DISPLAY_STEP: Record<Exclude<Unit, "efter_smak">, number> = {
  g: 100,
  st: 100,
  dl: 50,
  msk: 50,
  tsk: 50,
};

/**
 * Den beräknade mängden som den visas: "1,5 dl", "350 g", "2 st". Null för
 * efter smak. Avrundningen sker bara här – summan räknas exakt.
 */
export function formatShoppingAmount(
  amount: string | null,
  unit: Unit,
): string | null {
  if (unit === Unit.efter_smak || amount === null) {
    return null;
  }
  const step = DISPLAY_STEP[unit];
  const rounded = Math.ceil(toHundredths(amount) / step) * step;
  return `${amountFormat.format(rounded / 100)} ${UNIT_LABELS[unit]}`;
}

/**
 * Mängden som visas på raden, med punkt: den egna som den skrevs (ingen
 * avrundning), annars den beräknade avrundad uppåt. Null för efter smak.
 * Sparas som doneAmount när raden bockas av.
 */
export function shownAmount(item: ItemAmounts): string | null {
  if (item.unit === Unit.efter_smak) {
    return null;
  }
  if (item.customAmount !== null) {
    return item.customAmount;
  }
  if (item.computedAmount === null) {
    return null;
  }
  const step = DISPLAY_STEP[item.unit];
  return fromHundredths(
    Math.ceil(toHundredths(item.computedAmount) / step) * step,
  );
}

/**
 * Mängden på raden: den egna som den skrevs (ingen avrundning), annars den
 * beräknade avrundad. Efter smak → "efter smak".
 */
export function itemAmountLabel(item: ItemAmounts): string {
  if (item.unit === Unit.efter_smak) {
    return UNIT_LABELS.efter_smak;
  }
  const amount = shownAmount(item);
  return amount === null
    ? ""
    : `${amountFormat.format(Number(amount))} ${UNIT_LABELS[item.unit]}`;
}

/**
 * Det som fattas sedan raden bockades av: "80 g till", "0,5 dl till". Null
 * om inget fattas. Skillnaden mellan två visade mängder – ingen ny avrundning.
 */
export function missingAmountLabel(item: ItemDoneState): string | null {
  const missing = missingAmount(item);
  if (missing === null || item.unit === Unit.efter_smak) {
    return null;
  }
  return `${amountFormat.format(Number(missing))} ${UNIT_LABELS[item.unit]} till`;
}

/** "Kanelgröt ×5" – ×1 skrivs inte ut. */
export function sourceLabel(
  source: Pick<ShoppingItemSource, "title" | "count">,
) {
  return source.count > 1 ? `${source.title} ×${source.count}` : source.title;
}
