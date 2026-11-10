// Veckomenyn: platser per dag, dagar och validering.
// Platserna kommer från enum-typen `MealSlot` i prisma/schema.prisma.
import { z } from "zod";

import { Meal, MealSlot } from "@/generated/prisma/enums";

export { MealSlot };

/** Platserna i dagens meny i den ordning de visas (som dagen går). */
export const MEAL_SLOTS = Object.values(MealSlot);

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  frukost: "Frukost",
  mellanmal_1: "Mellanmål 1",
  lunch: "Lunch",
  mellanmal_2: "Mellanmål 2",
  middag: "Middag",
  kvallsmat: "Kvällsmat",
};

/**
 * Vilken sorts recept som passar på varje plats. Lunch och middag väljer
 * bland Lunch/Middag-recepten, båda mellanmålen bland Mellanmål.
 */
export const MEAL_SLOT_RECIPE_MEAL: Record<MealSlot, Meal> = {
  frukost: Meal.frukost,
  mellanmal_1: Meal.mellanmal,
  lunch: Meal.lunch_middag,
  mellanmal_2: Meal.mellanmal,
  middag: Meal.lunch_middag,
  kvallsmat: Meal.kvallsmat,
};

/** Om ett recept för `meal` får läggas på platsen `slot`. Kontrolleras i servicen. */
export function recipeFitsSlot(slot: MealSlot, meal: Meal): boolean {
  return MEAL_SLOT_RECIPE_MEAL[slot] === meal;
}

// ─── Dagar ───────────────────────────────────────────────────────────────────

/** Menyn har 1–7 dagar, från måndag. Samma gränser som CHECK-villkoren i migreringen. */
export const PLAN_DAYS_MIN = 1;
export const PLAN_DAYS_MAX = 7;

/** Veckodagarna, måndag = 1. Index 0 används inte. */
const DAY_LABELS = [
  "",
  "Måndag",
  "Tisdag",
  "Onsdag",
  "Torsdag",
  "Fredag",
  "Lördag",
  "Söndag",
] as const;

/** "Måndag" för 1 … "Söndag" för 7. */
export function dayLabel(day: number): string {
  if (!Number.isInteger(day) || day < PLAN_DAYS_MIN || day > PLAN_DAYS_MAX) {
    throw new RangeError(`Ogiltig veckodag: ${day}`);
  }
  return DAY_LABELS[day];
}

/** Ett heltal 1–7 från ett formulär (sträng) eller från kod (tal). */
function dayNumber(message: string) {
  return z.coerce
    .number(message)
    .int(message)
    .min(PLAN_DAYS_MIN, message)
    .max(PLAN_DAYS_MAX, message);
}

/** Antal dagar i menyn. */
export const dayCountSchema = dayNumber(
  `Välj mellan ${PLAN_DAYS_MIN} och ${PLAN_DAYS_MAX} dagar`,
);

/**
 * Ett recept på en plats i menyn. Att dagen ryms i menyns dayCount och att
 * receptet passar platsen (recipeFitsSlot) kontrolleras i servicen – där
 * finns menyn och receptet.
 */
export const mealPlanEntrySchema = z.object({
  day: dayNumber("Välj en dag"),
  slot: z.enum(MealSlot, "Välj en måltid"),
  recipeId: z.string().min(1, "Välj ett recept"),
});

export type MealPlanEntryInput = z.infer<typeof mealPlanEntrySchema>;
