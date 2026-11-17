// Datum i matdagboken. En dag skrivs som "2026-11-17" (en datumnyckel) i
// adresser, formulär och databasen (@db.Date). "Idag" räknas i svensk tid –
// servern går i UTC, och klockan 00.30 i Sverige är det fortfarande igår där.

/** Tidszonen som "idag" räknas i. */
export const DIARY_TIME_ZONE = "Europe/Stockholm";

/** Så långt bakåt man kan logga och bläddra, i dagar. */
export const DIARY_DAYS_BACK = 2 * 366;

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Om värdet är ett riktigt datum som "2026-11-17" (inte "2026-02-30"). */
export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }
  const match = DATE_KEY.exec(value);
  if (!match) {
    return false;
  }
  const date = dateKeyToDate(value);
  return !Number.isNaN(date.getTime()) && dateToDateKey(date) === value;
}

/** Dagens datum i `timeZone` (svensk tid om inget annat anges). */
export function todayKey(
  now: Date,
  timeZone: string = DIARY_TIME_ZONE,
): string {
  // en-CA skriver datum som ÅÅÅÅ-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Timmen just nu (0–23) i `timeZone` – för att gissa vilken måltid det är. */
export function currentHour(
  now: Date,
  timeZone: string = DIARY_TIME_ZONE,
): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return Number(hour);
}

/** "2026-11-17" → midnatt UTC den dagen, som Prisma sparar i en @db.Date-kolumn. */
export function dateKeyToDate(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

/** Ett datum från en @db.Date-kolumn (midnatt UTC) → "2026-11-17". */
export function dateToDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Dagen `days` dagar före (negativt) eller efter. */
export function addDays(key: string, days: number): string {
  const date = dateKeyToDate(key);
  date.setUTCDate(date.getUTCDate() + days);
  return dateToDateKey(date);
}

/**
 * Om man får logga på dagen: inte i framtiden och inte för länge sedan. En
 * dag framåt tillåts – den som är i en annan tidszon kan redan ha nästa dag.
 * Datumnycklar går att jämföra som text.
 */
export function isLoggableDate(key: string, today: string): boolean {
  return (
    isValidDateKey(key) &&
    key <= addDays(today, 1) &&
    key >= addDays(today, -DIARY_DAYS_BACK)
  );
}

/** "Idag", "Igår" eller t.ex. "tisdag 10 november" (med år om det är ett annat år). */
export function diaryDateLabel(key: string, today: string): string {
  if (key === today) {
    return "Idag";
  }
  if (key === addDays(today, -1)) {
    return "Igår";
  }
  if (key === addDays(today, 1)) {
    return "I morgon";
  }
  const sameYear = key.slice(0, 4) === today.slice(0, 4);
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(dateKeyToDate(key));
}
