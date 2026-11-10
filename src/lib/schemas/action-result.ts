// Det gemensamma svaret från alla server actions. Formulären visar det som en
// notis med `notifyResult` (src/lib/notify.ts), så att alla svar ser likadana ut.
//
// Texterna visas för användaren: korta, på svenska och utan tekniska detaljer.
// Skicka aldrig `err.message` (Prisma, better-auth …) – använd `failure()` utan text.

export const GENERIC_ERROR = "Något gick fel. Försök igen.";

export type ActionResult =
  { ok: true; message: string } | { ok: false; error: string };

/** Det gick bra – `message` visas som en notis, t.ex. "Receptet är sparat". */
export function success(message: string): ActionResult {
  return { ok: true, message };
}

/**
 * Det gick inte. Utan text: det allmänna felet.
 * Med text: bara ett fel som användaren kan åtgärda, t.ex. "Välj minst ett recept".
 */
export function failure(error: string = GENERIC_ERROR): ActionResult {
  return { ok: false, error };
}
