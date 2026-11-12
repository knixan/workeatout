// Större portioner (#69): räknar om ett recept efter medlemmens portionsnivå.
// Rena funktioner – ingen databas. Används av servicerna för receptsidan,
// receptlistan, veckomenyn och inköpslistan, så att alla visar samma mängder.
//
// Så räknas det:
// 1. Påslaget för nivån (t.ex. +500 kcal per dag) delas på recepten efter hur
//    stor del av en standarddag de är (receptets kcal / STANDARD_DAY_KCAL).
// 2. Ca 2/3 av påslaget läggs på kolhydraterna och 1/3 på proteinet. Saknar
//    receptet den ena sortens ingredienser går allt till den andra. Saknar det
//    båda (t.ex. en sås) ändras ingenting.
// 3. Ingredienserna med rollen kolhydrat/protein skalas lika mycket som
//    respektive makro. Det antar att makrot kommer från de ingredienserna – en
//    förenkling, därför visas allt som ca-värden. Fasta ingredienser rörs inte.
// 4. Ny kcal = receptets kcal + de nya grammen × 4 kcal (kolhydrat och protein).
//    Fettet ändras inte.
import { Unit, type PortionRole } from "@/lib/schemas/ingredient";
import {
  PORTION_LEVEL_EXTRA_KCAL,
  STANDARD_DAY_KCAL,
  type PortionLevel,
} from "@/lib/schemas/portion";

/** Näringsvärden per portion (heltal, ca-värden), som i Recipe. */
export type PortionNutrition = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

/** Hur mycket varje roll skalas. 1 = som i receptet. */
export type PortionFactors = Record<PortionRole, number>;

/** En ingrediensrad som kan skalas. */
export type ScalableIngredient = {
  portionRole: PortionRole;
  unit: Unit;
  /** Med punkt ("1.5"), som Prismas Decimal. Null för efter smak. */
  amount: string | null;
};

const KCAL_PER_GRAM_CARBS = 4;
const KCAL_PER_GRAM_PROTEIN = 4;

/** Andelen av påslaget som blir kolhydrater, när receptet har båda sorterna. */
export const CARB_SHARE = 2 / 3;

/**
 * Ett makro under så här många gram räknas inte – att skala upp 1 g
 * kolhydrater till 20 g skulle ge orimliga mängder av ingrediensen.
 */
export const MIN_SCALABLE_GRAMS = 5;

/** Ingen ingrediens blir mer än tre gånger så stor, hur liten den än är. */
export const MAX_FACTOR = 3;

const UNCHANGED: PortionFactors = { kolhydrat: 1, protein: 1, fast: 1 };

/**
 * Hur mycket kolhydrat- och proteiningredienserna skalas för `level`.
 * `roles` är rollerna på receptets ingredienser.
 */
export function portionFactors(
  nutrition: PortionNutrition,
  roles: Iterable<PortionRole>,
  level: PortionLevel,
): PortionFactors {
  const extraKcal =
    (PORTION_LEVEL_EXTRA_KCAL[level] * nutrition.kcal) / STANDARD_DAY_KCAL;
  if (extraKcal <= 0) {
    return UNCHANGED;
  }

  const present = new Set(roles);
  const hasCarbs =
    present.has("kolhydrat") && nutrition.carbs >= MIN_SCALABLE_GRAMS;
  const hasProtein =
    present.has("protein") && nutrition.protein >= MIN_SCALABLE_GRAMS;
  if (!hasCarbs && !hasProtein) {
    return UNCHANGED;
  }

  const carbShare = !hasCarbs ? 0 : hasProtein ? CARB_SHARE : 1;
  const factor = (shareKcal: number, kcalPerGram: number, grams: number) =>
    Math.min(MAX_FACTOR, 1 + shareKcal / kcalPerGram / grams);

  return {
    kolhydrat: hasCarbs
      ? factor(extraKcal * carbShare, KCAL_PER_GRAM_CARBS, nutrition.carbs)
      : 1,
    protein: hasProtein
      ? factor(
          extraKcal * (1 - carbShare),
          KCAL_PER_GRAM_PROTEIN,
          nutrition.protein,
        )
      : 1,
    fast: 1,
  };
}

/** Näringsvärdena efter skalningen, avrundade till heltal som i receptet. */
export function scaleNutrition(
  nutrition: PortionNutrition,
  factors: PortionFactors,
): PortionNutrition {
  const carbs = Math.round(nutrition.carbs * factors.kolhydrat);
  const protein = Math.round(nutrition.protein * factors.protein);
  return {
    kcal:
      nutrition.kcal +
      (carbs - nutrition.carbs) * KCAL_PER_GRAM_CARBS +
      (protein - nutrition.protein) * KCAL_PER_GRAM_PROTEIN,
    protein,
    carbs,
    fat: nutrition.fat,
  };
}

/**
 * Steget som en skalad mängd avrundas till – så att receptet visar mängder
 * man kan mäta upp. Ägg (st) i hela eller halva, gram i hela (under 20 g)
 * eller femtal, dl i kvartar och skedar i halvor.
 */
function roundingStep(unit: Exclude<Unit, "efter_smak">, value: number) {
  switch (unit) {
    case Unit.g:
      return value < 20 ? 1 : 5;
    case Unit.dl:
      return 0.25;
    case Unit.st:
    case Unit.msk:
    case Unit.tsk:
      return 0.5;
  }
}

/**
 * En mängd gånger `factor`, avrundad till ett steg som går att mäta upp och
 * aldrig mindre än receptets. Efter smak (eller ingen mängd) är oförändrat.
 * Svaret har punkt och högst två decimaler, som Prismas Decimal.
 */
export function scaleAmount(
  amount: string | null,
  unit: Unit,
  factor: number,
): string | null {
  if (amount === null || unit === Unit.efter_smak || factor === 1) {
    return amount;
  }
  const original = Number(amount);
  if (!Number.isFinite(original) || original < 0) {
    throw new RangeError(`Ogiltig mängd: ${amount}`);
  }
  const value = original * factor;
  const step = roundingStep(unit, value);
  const rounded = Math.max(original, Math.round(value / step) * step);
  return String(Number(rounded.toFixed(2)));
}

/**
 * Hela receptet för `level`: näringsvärden och ingredienser. Standardnivån
 * ger tillbaka samma objekt. Allt annat på receptet (titel, id …) behålls.
 */
export function scaleRecipe<
  I extends ScalableIngredient,
  R extends PortionNutrition & { ingredients: readonly I[] },
>(recipe: R, level: PortionLevel): R {
  const factors = portionFactors(
    recipe,
    recipe.ingredients.map((row) => row.portionRole),
    level,
  );
  if (factors === UNCHANGED) {
    return recipe;
  }
  return {
    ...recipe,
    ...scaleNutrition(recipe, factors),
    ingredients: recipe.ingredients.map((row) => ({
      ...row,
      amount: scaleAmount(row.amount, row.unit, factors[row.portionRole]),
    })),
  };
}

/** Bara kcal för `level` – det receptkorten och veckan visar. */
export function scaledKcal(
  nutrition: PortionNutrition,
  roles: Iterable<PortionRole>,
  level: PortionLevel,
): number {
  return scaleNutrition(nutrition, portionFactors(nutrition, roles, level))
    .kcal;
}
