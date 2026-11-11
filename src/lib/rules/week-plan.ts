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
  /** Dag 1–7 i menyn. */
  day: number;
  /** Alla platser i dagens ordning – `entry` är null där inget recept ligger. */
  slots: { slot: MealSlot; entry: T | null }[];
};

/**
 * Menyns dagar (Dag 1, Dag 2 …), varje dag med alla platser. Rader utanför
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

/** "dag 2", "dag 1 och 2", "dag 1, 2 och 3" – i dagarnas ordning. */
export function formatDayList(days: number[]): string {
  days.forEach(dayLabel); // kastar för en dag utanför 1–7
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length <= 1) {
    return sorted.length === 1 ? `dag ${sorted[0]}` : "";
  }
  return `dag ${sorted.slice(0, -1).join(", ")} och ${sorted.at(-1)}`;
}

/** Notisen efter **Lägg i veckan**, t.ex. "Tillagt på dag 2, frukost". */
export function addedToWeekMessage(days: number[], slot: MealSlot): string {
  return `Tillagt på ${formatDayList(days)}, ${MEAL_SLOT_LABELS[slot].toLowerCase()}`;
}

/**
 * Recepten som tas bort om menyn får `dayCount` dagar – de som ligger på
 * dagarna som försvinner. Tom lista = inget att fråga om.
 */
export function entriesOutsideDays<T extends PlacedEntry>(
  entries: T[],
  dayCount: number,
): T[] {
  return entries
    .filter((entry) => entry.day > dayCount)
    .sort((a, b) => a.day - b.day);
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
