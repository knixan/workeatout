// Felmeddelanden för inloggning och registrering, från better-auths HTTP-status.
// Texterna får aldrig avslöja om en e-postadress har ett konto: fel e-post och
// fel lösenord ger samma svar, och okända fel ger det allmänna felet.
import { GENERIC_ERROR } from "@/lib/schemas/action-result";

export const INVALID_CREDENTIALS = "Fel e-post eller lösenord";
export const TOO_MANY_ATTEMPTS =
  "För många försök. Vänta en stund och försök igen.";

/** Vilket formulär felet kommer från. */
export type AuthForm = "sign-in" | "sign-up";

/**
 * Meddelandet till användaren för en HTTP-status från better-auth
 * (`APIError.statusCode`). `statusCode` är `undefined` för andra fel.
 */
export function authErrorMessage(
  form: AuthForm,
  statusCode: number | undefined,
): string {
  if (statusCode === 429) {
    return TOO_MANY_ATTEMPTS;
  }
  // 401: okänd e-post eller fel lösenord – better-auth skiljer inte på dem.
  if (form === "sign-in" && statusCode === 401) {
    return INVALID_CREDENTIALS;
  }
  // Allt annat (400, 422, 500 …) är inget användaren kan åtgärda. Registreringen
  // svarar 200 även när e-posten redan finns (autoSignIn: false i auth.ts).
  return GENERIC_ERROR;
}
