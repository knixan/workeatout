// Matdagbokens summering (#57): posternas näringsvärden, dagens summa per
// måltid och texterna. Rena funktioner – ingen databas. Alla värden är
// uppskattningar och visas som "ca". Appen föreslår inga mål och ger inga råd.

import {
  DIARY_MEALS,
  FoodLogUnit,
  PORTIONS_MAX,
  type DiaryMeal,
} from "@/lib/schemas/food-log";

export type Nutrition = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

/** Det en post behöver för att räknas: mängden och värdena per bas. */
export type FoodLogAmount = {
  /** Antal portioner eller gram. */
  amount: number;
  unit: FoodLogUnit;
  /** Per portion (unit = portion) eller per 100 g (unit = g). */
  kcalPerBase: number;
  proteinPerBase: number;
  carbsPerBase: number;
  fatPerBase: number;
};

const ZERO: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

/** Hur stor basen är i postens enhet: 1 portion eller 100 g. */
export function baseAmount(unit: FoodLogUnit): number {
  return unit === FoodLogUnit.g ? 100 : 1;
}

/** Postens näringsvärden (inte avrundade): värdena per bas × mängden. */
export function foodLogNutrition(entry: FoodLogAmount): Nutrition {
  const factor = entry.amount / baseAmount(entry.unit);
  return {
    kcal: entry.kcalPerBase * factor,
    protein: entry.proteinPerBase * factor,
    carbs: entry.carbsPerBase * factor,
    fat: entry.fatPerBase * factor,
  };
}

export function sumNutrition(values: readonly Nutrition[]): Nutrition {
  return values.reduce(
    (total, value) => ({
      kcal: total.kcal + value.kcal,
      protein: total.protein + value.protein,
      carbs: total.carbs + value.carbs,
      fat: total.fat + value.fat,
    }),
    ZERO,
  );
}

/** Avrundat till heltal – mer exakt än så blir det aldrig. */
export function roundNutrition(value: Nutrition): Nutrition {
  return {
    kcal: Math.round(value.kcal),
    protein: Math.round(value.protein),
    carbs: Math.round(value.carbs),
    fat: Math.round(value.fat),
  };
}

export type DiaryMealGroup<E> = {
  meal: DiaryMeal;
  entries: E[];
  /** Avrundad summa för måltiden. */
  total: Nutrition;
};

export type DiaryDay<E> = {
  /** Alla måltider i dagens ordning, även de utan poster. */
  meals: DiaryMealGroup<E>[];
  /**
   * Avrundad summa för dagen. Räknas på de oavrundade posterna, så att den
   * kan skilja ett par kcal från summan av måltiderna.
   */
  total: Nutrition;
  /** Antal poster under dagen. */
  count: number;
};

/**
 * Dagens poster grupperade per måltid, med summor. Posterna ligger kvar i den
 * ordning de kom in (äldst först, som de loggades).
 */
export function buildDiaryDay<E extends FoodLogAmount & { meal: DiaryMeal }>(
  entries: readonly E[],
): DiaryDay<E> {
  const meals = DIARY_MEALS.map((meal) => {
    const mealEntries = entries.filter((entry) => entry.meal === meal);
    return {
      meal,
      entries: mealEntries,
      total: roundNutrition(sumNutrition(mealEntries.map(foodLogNutrition))),
    };
  });
  return {
    meals,
    total: roundNutrition(sumNutrition(entries.map(foodLogNutrition))),
    count: entries.length,
  };
}

const numberFormat = new Intl.NumberFormat("sv-SE", {
  maximumFractionDigits: 1,
});

/** "ca 1 234 kcal". Alltid ungefärligt. */
export function formatKcal(kcal: number): string {
  return `ca ${numberFormat.format(Math.round(kcal))} kcal`;
}

/** "150 g", "1 portion", "1,5 portioner". */
export function formatFoodLogAmount(amount: number, unit: FoodLogUnit): string {
  const value = numberFormat.format(amount);
  if (unit === FoodLogUnit.g) {
    return `${value} g`;
  }
  return amount === 1 ? "1 portion" : `${value} portioner`;
}

/** "ca 20 g protein · 45 g kolhydrater · 10 g fett". */
export function formatMacros(value: Nutrition): string {
  const rounded = roundNutrition(value);
  return `ca ${rounded.protein} g protein · ${rounded.carbs} g kolhydrater · ${rounded.fat} g fett`;
}

/**
 * Var dagen ligger mot användarens eget mål, som en neutral text. Bara när
 * användaren själv har skrivit in ett mål – appen föreslår inget.
 */
export function kcalGoalText(totalKcal: number, goal: number): string {
  const diff = Math.round(goal - totalKcal);
  const format = (kcal: number) => numberFormat.format(kcal);
  if (diff === 0) {
    return `Precis ditt mål på ${format(goal)} kcal`;
  }
  return diff > 0
    ? `ca ${format(diff)} kcal kvar till ditt mål på ${format(goal)} kcal`
    : `ca ${format(-diff)} kcal över ditt mål på ${format(goal)} kcal`;
}

/** Kcal per gram: protein och kolhydrater 4, fett 9. */
export const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 } as const;

export type Macro = keyof typeof KCAL_PER_GRAM;

/** Ordningen i stapeln och förklaringen. */
export const MACROS: readonly Macro[] = ["protein", "carbs", "fat"];

export type MacroSegment = {
  macro: Macro;
  /** Ungefärliga kcal från makrot. */
  kcal: number;
  /** Andel av stapelns bredd, 0–1. */
  share: number;
};

/**
 * Stapelns delar: hur mycket kcal protein, kolhydrater och fett ger. Med ett
 * eget mål är hela stapeln målet (eller dagen, om den är större) – annars är
 * hela stapeln dagens makron, så att man ser fördelningen. Tom dag → tom lista.
 */
export function macroSegments(
  value: Nutrition,
  goal: number | null,
): MacroSegment[] {
  const kcal = MACROS.map((macro) => value[macro] * KCAL_PER_GRAM[macro]);
  const sum = kcal.reduce((total, part) => total + part, 0);
  if (sum <= 0) {
    return [];
  }
  const scale = goal === null ? sum : Math.max(goal, sum);
  return MACROS.map((macro, index) => ({
    macro,
    kcal: kcal[index],
    share: kcal[index] / scale,
  }));
}

/**
 * Måltiden som är förvald när man loggar utan att ha valt en, efter klockan
 * (svensk tid). Bara en gissning – användaren kan alltid byta.
 */
export function defaultDiaryMeal(hour: number): DiaryMeal {
  if (hour >= 5 && hour < 10) {
    return "frukost";
  }
  if (hour >= 10 && hour < 14) {
    return "lunch";
  }
  if (hour >= 14 && hour < 17) {
    return "mellanmal";
  }
  if (hour >= 17 && hour < 20) {
    return "middag";
  }
  return "kvallsmat";
}

/**
 * Om mängden går att spara i enheten. Gram har en egen gräns i schemat;
 * portioner får vara högst PORTIONS_MAX.
 */
export function isAmountAllowed(amount: number, unit: FoodLogUnit): boolean {
  return unit === FoodLogUnit.g || amount <= PORTIONS_MAX;
}
