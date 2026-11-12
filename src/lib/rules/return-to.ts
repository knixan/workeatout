// Vart man skickas efter inloggningen (?till=/inkopslista).
// Adressen kommer från URL:en och går att fylla i av vem som helst – utan
// kontrollen kan en länk till /logga-in?till=https://evil.se skicka en
// nyss inloggad användare till en falsk sida (öppen omdirigering).

import { ROUTES } from "@/lib/routes";

/** Dit man kommer när ingen eller en ogiltig adress är angiven. */
export const DEFAULT_RETURN_TO: string = ROUTES.week;

/** Namnet på parametern i adressen, svenskt som övriga. */
export const RETURN_TO_PARAM = "till";

const MAX_LENGTH = 2048;

/** Bara för att tolka adressen – ingen begäran görs dit. */
const INTERNAL_ORIGIN = "http://workeatout.invalid";

/** Sidor man inte ska tillbaka till: man hamnar då på inloggningen igen. */
const AUTH_PATHS: string[] = [ROUTES.signIn, ROUTES.signUp];

/**
 * En intern sökväg att skicka användaren till, annars DEFAULT_RETURN_TO.
 * Godtar bara "/…" på samma webbplats: inte "//evil.se", "/\evil.se",
 * "https://…", "javascript:" eller tecken som webbläsaren tar bort (tab, radbrytning).
 */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== "string" || value.length > MAX_LENGTH) {
    return DEFAULT_RETURN_TO;
  }
  // En sökväg börjar med exakt ett snedstreck. "\" tolkas som "/" av
  // webbläsaren, och kontrolltecken tas bort innan adressen tolkas.
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u001f\u007f]/.test(value)
  ) {
    return DEFAULT_RETURN_TO;
  }

  // Dubbelkoll: tolka som webbläsaren och kräv samma ursprung.
  let url: URL;
  try {
    url = new URL(value, INTERNAL_ORIGIN);
  } catch {
    return DEFAULT_RETURN_TO;
  }
  // Kodade snedstreck i sökvägen (/%2F%2Fevil.se) avkodas av en del servrar
  // till //evil.se. Inga av appens adresser har sådana, så avvisa dem.
  if (url.origin !== INTERNAL_ORIGIN || /%2f|%5c/i.test(url.pathname)) {
    return DEFAULT_RETURN_TO;
  }
  if (AUTH_PATHS.includes(url.pathname)) {
    return DEFAULT_RETURN_TO;
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * En adress med ?till=… om man ska någon annanstans än standardsidan,
 * t.ex. withReturnTo("/logga-in", "/inkopslista") → "/logga-in?till=%2Finkopslista".
 */
export function withReturnTo(
  path: string,
  returnTo: string | undefined,
): string {
  if (!returnTo) {
    return path;
  }
  const safe = safeReturnTo(returnTo);
  if (safe === DEFAULT_RETURN_TO) {
    return path;
  }
  const params = new URLSearchParams({ [RETURN_TO_PARAM]: safe });
  return `${path}?${params.toString()}`;
}
