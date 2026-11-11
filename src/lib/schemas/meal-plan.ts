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
  lunch_sas: "Sås till lunch",
  mellanmal_2: "Mellanmål 2",
  middag: "Middag",
  middag_sas: "Sås till middag",
  kvallsmat: "Kvällsmat",
};

/**
 * Vilken sorts recept som passar på varje plats. Lunch och middag väljer
 * bland Lunch/Middag-recepten, båda mellanmålen bland Mellanmål och båda
 * såsplatserna bland Kalla såser.
 */
export const MEAL_SLOT_RECIPE_MEAL: Record<MealSlot, Meal> = {
  frukost: Meal.frukost,
  mellanmal_1: Meal.mellanmal,
  lunch: Meal.lunch_middag,
  lunch_sas: Meal.kall_sas,
  mellanmal_2: Meal.mellanmal,
  middag: Meal.lunch_middag,
  middag_sas: Meal.kall_sas,
  kvallsmat: Meal.kvallsmat,
};

/** Om platsen är en kall sås till lunch eller middag (visas indragen under måltiden). */
export function isSauceSlot(slot: MealSlot): boolean {
  return MEAL_SLOT_RECIPE_MEAL[slot] === Meal.kall_sas;
}

/** Om ett recept för `meal` får läggas på platsen `slot`. Kontrolleras i servicen. */
export function recipeFitsSlot(slot: MealSlot, meal: Meal): boolean {
  return MEAL_SLOT_RECIPE_MEAL[slot] === meal;
}

/** Platserna ett recept för `meal` passar på, i dagens ordning. Lunch/Middag → lunch och middag. */
export function slotsForMeal(meal: Meal): MealSlot[] {
  return MEAL_SLOTS.filter((slot) => recipeFitsSlot(slot, meal));
}

// ─── Dagar ───────────────────────────────────────────────────────────────────

/**
 * Menyn har 1–7 dagar. De heter Dag 1, Dag 2 … och är inte knutna till
 * veckodagar eller datum. Samma gränser som CHECK-villkoren i migreringen.
 */
export const PLAN_DAYS_MIN = 1;
export const PLAN_DAYS_MAX = 7;

/** Antal dagar i en ny meny – användaren kan välja färre. */
export const PLAN_DAYS_DEFAULT = 7;

/** "Dag 1" … "Dag 7". */
export function dayLabel(day: number): string {
  if (!Number.isInteger(day) || day < PLAN_DAYS_MIN || day > PLAN_DAYS_MAX) {
    throw new RangeError(`Ogiltig dag: ${day}`);
  }
  return `Dag ${day}`;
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

// ─── Actions ─────────────────────────────────────────────────────────────────

/**
 * **Lägg i veckan**: ett recept på samma plats en eller flera dagar. Finns
 * det redan ett recept på platsen byts det ut.
 */
export const addToWeekSchema = mealPlanEntrySchema.omit({ day: true }).extend({
  days: z
    .array(dayNumber("Välj en dag"))
    .min(1, "Välj minst en dag")
    .max(PLAN_DAYS_MAX, `Välj högst ${PLAN_DAYS_MAX} dagar`)
    .refine(
      (days) => new Set(days).size === days.length,
      "Samma dag är vald två gånger",
    ),
});

export type AddToWeekInput = z.infer<typeof addToWeekSchema>;

/** Ta bort ett recept ur menyn. Servern kontrollerar att raden är användarens. */
export const removeWeekEntrySchema = z.object({
  entryId: z.string().min(1, "Receptet finns inte i menyn"),
});

/**
 * **Börja om**: bockarna i inköpslistan nollställs alltid. `keepMenu` behåller
 * recepten – annars töms menyn.
 */
export const startOverSchema = z.object({
  keepMenu: z.boolean("Välj om recepten ska ligga kvar"),
});

/**
 * Hur många dagar man planerar och handlar för. Recept på dagar som
 * försvinner tas bort – klienten frågar först.
 */
export const setDayCountSchema = z.object({
  dayCount: dayCountSchema,
});

/** Fel som användaren kan åtgärda. */
export const WEEK_PLAN_ERRORS = {
  recipeNotFound: "Receptet finns inte längre. Välj ett annat.",
  wrongSlot: "Receptet passar inte på den måltiden – välj en annan",
  dayOutsidePlan: "Dagen finns inte i din meny",
  entryNotFound: "Receptet finns inte längre i menyn. Ladda om sidan.",
} as const;

export type WeekPlanError = keyof typeof WEEK_PLAN_ERRORS;

// ─── Från veckan till recepten ───────────────────────────────────────────────

/**
 * Platsen man valde **Lägg till** eller **Byt** på i veckan, från adressen:
 * `/recept?maltid=frukost&dag=2&plats=frukost`. Följer med till receptet, så
 * att dag och måltid redan är valda. Saknas, är ogiltig eller upprepad → undefined.
 */
export const weekTargetSchema = z
  .object({
    dag: dayNumber("Välj en dag"),
    plats: z.enum(MealSlot),
  })
  .transform(({ dag, plats }) => ({ day: dag, slot: plats }))
  .optional()
  .catch(undefined);

export type WeekTarget = { day: number; slot: MealSlot };
