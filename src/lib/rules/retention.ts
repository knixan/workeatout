// Hur länge personuppgifter sparas (GDPR: lagringsminimering). Samma värden i
// konfigurationen (auth.ts, rate limiting) och i integritetspolicyn (/integritet)
// – ändra bara här, så säger policyn alltid det som faktiskt händer.
// Filen får inte importera prisma, auth eller env.
import type { BetterAuthOptions } from "better-auth";

const DAY_SECONDS = 24 * 60 * 60;

/** En inloggning gäller så här många dagar efter att den senast användes. */
export const SESSION_EXPIRES_DAYS = 7;

/**
 * Inloggningens livslängd i better-auth. Används appen förlängs sessionen
 * (högst en gång per dygn), så den går ut SESSION_EXPIRES_DAYS efter senaste
 * användningen. Samma i appen och i testerna (src/lib/testing/test-auth.ts).
 */
export const sessionOptions = {
  expiresIn: SESSION_EXPIRES_DAYS * DAY_SECONDS,
  updateAge: DAY_SECONDS,
} satisfies BetterAuthOptions["session"];

/** Räknarna för rate limiting (hashade nycklar, IP i better-auths tabell) tas bort efter så här många timmar. */
export const RATE_LIMIT_RETENTION_HOURS = 24;

/**
 * Ett konto utan inloggning så här länge raderas, med ett mejl
 * INACTIVE_ACCOUNT_WARNING_DAYS innan. Står i policyn – jobbet som raderar kommer i #47.
 */
export const INACTIVE_ACCOUNT_MONTHS = 24;
export const INACTIVE_ACCOUNT_WARNING_DAYS = 30;

/** Hur länge Resend sparar skickade mejl (mottagare, ämne, innehåll) – enligt Resends villkor. */
export const RESEND_EMAIL_RETENTION_DAYS = 30;
