/** Veckor räknas i svensk tid, oavsett var servern kör (Vercel kör i UTC). */
export const APP_TIME_ZONE = "Europe/Stockholm";

const DAY_MS = 24 * 60 * 60 * 1000;

// Datum utan klockslag skrivs "YYYY-MM-DD" och räknas som UTC-midnatt – då
// påverkar varken sommartid eller serverns tidszon.

/** Kalenderdatumet för `now` i `timeZone`, t.ex. "2026-11-10". */
function localDate(now: Date, timeZone: string): Date {
  // en-CA ger formatet ÅÅÅÅ-MM-DD.
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(`${date}T00:00:00Z`);
}

/** Veckodagen för ett UTC-datum, måndag = 1 … söndag = 7. */
function weekday(date: Date): number {
  return ((date.getUTCDay() + 6) % 7) + 1; // söndag = 0 → 7
}

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Måndagen i den vecka som `now` ligger i, som datum utan klockslag ("YYYY-MM-DD").
 * Veckan börjar måndag 00:00 i `timeZone`.
 */
export function getWeekStart(
  now: Date,
  timeZone: string = APP_TIME_ZONE,
): string {
  const date = localDate(now, timeZone);
  return toDateString(new Date(date.getTime() - (weekday(date) - 1) * DAY_MS));
}

/** Veckodagen för `now` i `timeZone`: måndag = 1 … söndag = 7 (som menyns dagar). */
export function getDayOfWeek(
  now: Date,
  timeZone: string = APP_TIME_ZONE,
): number {
  return weekday(localDate(now, timeZone));
}

/** Datumet `days` dagar efter `date` ("YYYY-MM-DD"). */
export function addDays(date: string, days: number): string {
  return toDateString(
    new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS),
  );
}

/**
 * Dagen i menyn som är idag (1–7), eller null om menyn gäller en annan vecka.
 * `weekStart` är menyns måndag.
 */
export function todayInWeek(
  weekStart: string,
  now: Date,
  timeZone: string = APP_TIME_ZONE,
): number | null {
  return weekStart === getWeekStart(now, timeZone)
    ? getDayOfWeek(now, timeZone)
    : null;
}

/** Gäller menyn en vecka som redan är slut? Då kan användaren börja en ny. */
export function isPastWeek(
  weekStart: string,
  now: Date,
  timeZone: string = APP_TIME_ZONE,
): boolean {
  // "YYYY-MM-DD" sorteras som datum.
  return weekStart < getWeekStart(now, timeZone);
}

/**
 * Veckonumret enligt ISO 8601, som i svenska kalendrar: vecka 1 är veckan
 * med årets första torsdag. 1 januari kan alltså ligga i vecka 52 eller 53.
 */
export function getIsoWeekNumber(date: string): number {
  const day = new Date(`${date}T00:00:00Z`);
  // Torsdagen i samma vecka avgör vilket år veckan hör till.
  const thursday = new Date(day.getTime() + (4 - weekday(day)) * DAY_MS);
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return Math.floor((thursday.getTime() - yearStart) / DAY_MS / 7) + 1;
}

const dayMonth = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** "9 november" */
export function formatDayMonth(date: string): string {
  return dayMonth.format(new Date(`${date}T00:00:00Z`));
}

/**
 * Menyns datum, t.ex. "9–15 november" eller "30 november – 6 december".
 * `dayCount` dagar från måndagen `weekStart`.
 */
export function formatWeekRange(weekStart: string, dayCount: number): string {
  const end = addDays(weekStart, dayCount - 1);
  if (dayCount === 1) {
    return formatDayMonth(weekStart);
  }
  if (weekStart.slice(0, 7) === end.slice(0, 7)) {
    return `${Number(weekStart.slice(8))}–${formatDayMonth(end)}`;
  }
  return `${formatDayMonth(weekStart)} – ${formatDayMonth(end)}`;
}
