// Radera kontot utan lösenord (#89). Den som loggar in med Google eller
// Facebook har inget lösenord att bekräfta med. I stället måste inloggningen
// vara ny: en upplåst telefon som varit inloggad länge räcker inte.

/** Hur ny inloggningen måste vara för att radera ett konto utan lösenord. */
export const RECENT_SIGN_IN_MINUTES = 10;

/** Loggade användaren in (sessionen skapades) för högst 10 minuter sedan? */
export function isRecentSignIn(
  sessionCreatedAt: Date,
  now: Date = new Date(),
): boolean {
  const age = now.getTime() - sessionCreatedAt.getTime();
  // En tid i framtiden (fel klocka) räknas inte som ny.
  return age >= 0 && age < RECENT_SIGN_IN_MINUTES * 60 * 1000;
}

/** Felet när inloggningen är för gammal. Formuläret visar då knapparna för att logga in igen. */
export const SIGN_IN_AGAIN_TO_DELETE = `Logga in igen för att radera kontot. Det måste vara högst ${RECENT_SIGN_IN_MINUTES} minuter sedan du loggade in.`;
