/** Veckor räknas i svensk tid, oavsett var servern kör (Vercel kör i UTC). */
export const APP_TIME_ZONE = "Europe/Stockholm";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Måndagen i den vecka som `now` ligger i, som datum utan klockslag ("YYYY-MM-DD").
 * Veckan börjar måndag 00:00 i `timeZone`.
 */
export function getWeekStart(
  now: Date,
  timeZone: string = APP_TIME_ZONE,
): string {
  // Kalenderdatumet i rätt tidszon, t.ex. "2026-11-10" (en-CA ger formatet ÅÅÅÅ-MM-DD).
  const localDate = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

  // Räkna på datumet som UTC-midnatt – då påverkar varken sommartid eller serverns tidszon.
  const date = new Date(`${localDate}T00:00:00Z`);
  const daysSinceMonday = (date.getUTCDay() + 6) % 7; // söndag = 0 → 6, måndag = 1 → 0

  return new Date(date.getTime() - daysSinceMonday * DAY_MS)
    .toISOString()
    .slice(0, 10);
}
