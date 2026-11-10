// Gränser för konton. Samma värden i better-auth (src/lib/auth.ts) och i
// formulärens zod-scheman (#9) – ändra bara här.

/** better-auths standard är 8. NIST rekommenderar minst 8 och att långa lösenord tillåts. */
export const PASSWORD_MIN_LENGTH = 8;
/** Övre gräns så att ingen kan skicka in ett jättelångt lösenord och låta servern hasha det. */
export const PASSWORD_MAX_LENGTH = 128;
