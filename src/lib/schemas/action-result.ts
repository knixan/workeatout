// Det gemensamma svaret från alla server actions. Formulären visar det som en
// notis med `notifyResult` (src/lib/notify.ts), så att alla svar ser likadana ut.
//
// Texterna visas för användaren: korta, på svenska och utan tekniska detaljer.
// Skicka aldrig `err.message` (Prisma, better-auth …) – använd `failure()` utan text.

export const GENERIC_ERROR = "Något gick fel. Försök igen.";

export type ActionFailure = { ok: false; error: string };

export type ActionResult = { ok: true; message: string } | ActionFailure;

/**
 * Som ActionResult, men med data när det gick bra – t.ex. id:t på det som
 * just skapades, så att formuläret kan gå vidare till det. Fungerar också
 * där ett ActionResult väntas (t.ex. `notifyResult`).
 */
export type ActionResultWithData<T> =
  { ok: true; message: string; data: T } | ActionFailure;

/** Det gick bra – `message` visas som en notis, t.ex. "Receptet är sparat". */
export function success(message: string): ActionResult {
  return { ok: true, message };
}

/** Det gick bra – med data till formuläret. Skicka bara det klienten behöver. */
export function successWithData<T>(
  message: string,
  data: T,
): ActionResultWithData<T> {
  return { ok: true, message, data };
}

/**
 * Det gick inte. Utan text: det allmänna felet.
 * Med text: bara ett fel som användaren kan åtgärda, t.ex. "Välj minst ett recept".
 */
export function failure(error: string = GENERIC_ERROR): ActionFailure {
  return { ok: false, error };
}
