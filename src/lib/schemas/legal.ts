// Integritetspolicyn och villkoren (#36): uppgifter som båda sidorna använder.
// Ingen server-only – inga hemligheter här.

/**
 * Personuppgiftsansvarig. Just nu en privatperson som driver Workeatout, och
 * det står i båda texterna. Startas ett företag: lägg till namn och org.nr här
 * och skriv om avsnitten "Vem står bakom Workeatout?" (villkoren) och "Vem
 * ansvarar för dina uppgifter?" (integritetspolicyn).
 */
export const DATA_CONTROLLER = {
  name: "Workeatout",
  email: "kontakt@workeatout.se",
} as const;

/**
 * När texterna senast ändrades (ÅÅÅÅ-MM-DD). Ändras villkoren eller policyn på
 * ett sätt som spelar roll för medlemmarna – mejla dem innan det börjar gälla.
 */
export const PRIVACY_UPDATED_AT = "2026-12-08";
export const TERMS_UPDATED_AT = "2026-11-12";

const dateFormat = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** "2026-11-11" → "11 november 2026". */
export function formatLegalDate(isoDate: string): string {
  return dateFormat.format(new Date(`${isoDate}T00:00:00Z`));
}
