// En hel dag med recepten: snitt och spann i kcal, för guiden "Så använder du
// recepten". Räknas från de publicerade recepten, så att texten stämmer när
// admin lägger till eller ändrar recept.

import {
  MEAL_SLOTS,
  MEAL_SLOT_RECIPE_MEAL,
  isSauceSlot,
} from "@/lib/schemas/meal-plan";
import type { Meal } from "@/lib/schemas/recipe";

type RecipeKcal = { meal: Meal; kcal: number };

export type DayKcalSpan = {
  /** Snittet för en dag med alla måltider (utan såser), avrundat till tiotal. */
  average: number;
  /** Den lättaste dagen, utan såser. */
  min: number;
  /** Den tyngsta dagen, utan såser. */
  max: number;
  /** Den tyngsta dagen med kalla såser till lunch och middag, eller null om det inte finns några såser. */
  maxWithSauces: number | null;
};

const sum = (values: readonly number[]) =>
  values.reduce((total, value) => total + value, 0);

/**
 * Lättaste, tyngsta och genomsnittliga dagen om man väljer ett recept till
 * varje plats i menyn (frukost, två mellanmål, lunch, middag, kvällsmat).
 * Null om någon måltid saknar recept – då går det inte att fylla en dag.
 */
export function dayKcalSpan(
  recipes: readonly RecipeKcal[],
): DayKcalSpan | null {
  const kcalFor = (meal: Meal) =>
    recipes.filter((recipe) => recipe.meal === meal).map((r) => r.kcal);

  const mealSlots = MEAL_SLOTS.filter((slot) => !isSauceSlot(slot));
  const perSlot = mealSlots.map((slot) => kcalFor(MEAL_SLOT_RECIPE_MEAL[slot]));
  if (perSlot.some((kcal) => kcal.length === 0)) {
    return null;
  }

  const max = sum(perSlot.map((kcal) => Math.max(...kcal)));
  const sauceSlots = MEAL_SLOTS.filter(isSauceSlot);
  const saucesPerSlot = sauceSlots.map((slot) =>
    kcalFor(MEAL_SLOT_RECIPE_MEAL[slot]),
  );
  const hasSauces = saucesPerSlot.every((kcal) => kcal.length > 0);

  return {
    average:
      Math.round(sum(perSlot.map((kcal) => sum(kcal) / kcal.length)) / 10) * 10,
    min: sum(perSlot.map((kcal) => Math.min(...kcal))),
    max,
    maxWithSauces: hasSauces
      ? max + sum(saucesPerSlot.map((kcal) => Math.max(...kcal)))
      : null,
  };
}

const formatKcal = (kcal: number) =>
  `ca ${new Intl.NumberFormat("sv-SE").format(kcal)} kcal`;

/** Stycket i guiden "Så använder du recepten". */
export function dayKcalSpanText(span: DayKcalSpan): string {
  const withSauces =
    span.maxWithSauces === null
      ? ""
      : `, eller ${formatKcal(span.maxWithSauces)} med såser`;
  return (
    `En hel dag med frukost, två mellanmål, lunch, middag och kvällsmat ger i snitt ${formatKcal(span.average)}. ` +
    `Spannet är stort. Den lättaste dagen landar på ${formatKcal(span.min)} och den tyngsta på ${formatKcal(span.max)}${withSauces}. ` +
    "Vilka recept man väljer spelar alltså mer roll än snittet."
  );
}
