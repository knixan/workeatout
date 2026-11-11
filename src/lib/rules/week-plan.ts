// Veckomenyn: dagarna i UI:t, valen i "Lägg i veckan" och notisernas texter.

import {
  MEAL_SLOTS,
  MEAL_SLOT_LABELS,
  dayLabel,
  recipeFitsSlot,
  slotsForMeal,
  type MealSlot,
  type WeekTarget,
} from "@/lib/schemas/meal-plan";
import type { Meal } from "@/lib/schemas/recipe";

/** En plats i menyn, med eller utan recept. */
type PlacedEntry = { day: number; slot: MealSlot };

export type WeekDay<T> = {
  /** 1–7, måndag = 1. */
  day: number;
  /** Alla platser i dagens ordning – `entry` är null där inget recept ligger. */
  slots: { slot: MealSlot; entry: T | null }[];
};

/**
 * Menyns dagar från måndag, varje dag med alla sex platser. Rader utanför
 * menyns dagar (`dayCount`) visas inte.
 */
export function buildWeekDays<T extends PlacedEntry>(
  entries: T[],
  dayCount: number,
): WeekDay<T>[] {
  const byPlace = new Map(
    entries.map((entry) => [`${entry.day}:${entry.slot}`, entry]),
  );
  return Array.from({ length: dayCount }, (_, index) => {
    const day = index + 1;
    return {
      day,
      slots: MEAL_SLOTS.map((slot) => ({
        slot,
        entry: byPlace.get(`${day}:${slot}`) ?? null,
      })),
    };
  });
}

/** "måndag", "måndag och tisdag", "måndag, tisdag och onsdag" – i veckans ordning. */
export function formatDayList(days: number[]): string {
  const names = [...days]
    .sort((a, b) => a - b)
    .map((day) => dayLabel(day).toLowerCase());
  if (names.length <= 1) {
    return names.join("");
  }
  return `${names.slice(0, -1).join(", ")} och ${names.at(-1)}`;
}

/** Notisen efter **Lägg i veckan**, t.ex. "Tillagt på tisdag, frukost". */
export function addedToWeekMessage(days: number[], slot: MealSlot): string {
  const meal = MEAL_SLOT_LABELS[slot].toLowerCase();
  if (days.length === 7) {
    return `Tillagt alla dagar, ${meal}`;
  }
  return `Tillagt på ${formatDayList(days)}, ${meal}`;
}

/**
 * Det som är förvalt i **Lägg i veckan**. Kommer man från en plats i veckan
 * (`target`) är den platsen vald – om receptet passar där. Annars den första
 * platsen som passar receptets måltid och ingen dag.
 */
export function initialAddToWeekChoice(
  meal: Meal,
  dayCount: number,
  target?: WeekTarget,
): { slot: MealSlot; days: number[] } {
  if (target && recipeFitsSlot(target.slot, meal) && target.day <= dayCount) {
    return { slot: target.slot, days: [target.day] };
  }
  return { slot: slotsForMeal(meal)[0], days: [] };
}

/**
 * Recepten som byts ut om receptet läggs på `slot` de valda dagarna – för att
 * kunna säga det innan man trycker. Samma recept på samma plats räknas inte.
 */
export function entriesToReplace<T extends PlacedEntry & { recipeId: string }>(
  entries: T[],
  choice: { recipeId: string; slot: MealSlot; days: number[] },
): T[] {
  return entries
    .filter(
      (entry) =>
        entry.slot === choice.slot &&
        choice.days.includes(entry.day) &&
        entry.recipeId !== choice.recipeId,
    )
    .sort((a, b) => a.day - b.day);
}
