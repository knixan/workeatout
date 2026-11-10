// Felmeddelanden för konton (inloggning, registrering, lösenord), från
// better-auths HTTP-status.
// Texterna får aldrig avslöja om en e-postadress har ett konto: fel e-post och
// fel lösenord ger samma svar, och okända fel ger det allmänna felet.
import { VERIFICATION_LINK_HOURS } from "@/lib/rules/email-content";
import { GENERIC_ERROR } from "@/lib/schemas/action-result";

export const INVALID_CREDENTIALS = "Fel e-post eller lösenord";
export const TOO_MANY_ATTEMPTS =
  "För många försök. Vänta en stund och försök igen.";
/**
 * better-auth svarar 403 först när lösenordet är rätt, så den som ser det här
 * vet redan att kontot finns. Ett nytt mejl har skickats (sendOnSignIn).
 */
export const EMAIL_NOT_VERIFIED =
  "Bekräfta din e-postadress först. Vi har skickat en ny länk till dig.";
/** better-auth svarar 400 när återställningslänken har gått ut eller redan använts. */
export const RESET_LINK_INVALID =
  "Länken har gått ut eller redan använts. Be om en ny länk.";

/**
 * Fel nuvarande lösenord på /konto. Användaren är redan inloggad, så det
 * avslöjar inget att säga att just lösenordet är fel.
 */
export const WRONG_PASSWORD = "Fel lösenord";

/** Vilket formulär felet kommer från. */
export type AuthForm =
  | "sign-in"
  | "sign-up"
  | "resend-verification"
  | "forgot-password"
  | "reset-password"
  | "change-password"
  | "delete-account"
  | "update-name";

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
  if (form === "sign-in" && statusCode === 403) {
    return EMAIL_NOT_VERIFIED;
  }
  // Lösenordet har zod redan kontrollerat – då återstår bara länken.
  if (form === "reset-password" && statusCode === 400) {
    return RESET_LINK_INVALID;
  }
  // better-auth svarar 400 (INVALID_PASSWORD) när det nuvarande lösenordet är
  // fel. zod har redan kontrollerat det nya lösenordet.
  if (
    (form === "change-password" || form === "delete-account") &&
    statusCode === 400
  ) {
    return WRONG_PASSWORD;
  }
  // Allt annat (400, 422, 500 …) är inget användaren kan åtgärda. Registreringen
  // svarar 200 även när e-posten redan finns (requireEmailVerification i auth.ts).
  return GENERIC_ERROR;
}

/**
 * Texten på sidan dit länken i bekräftelsemejlet leder, när better-auth har
 * lagt till `?error=…` (länken har gått ut, är ogiltig eller kontot är borta).
 * `null` = inget fel.
 */
export function verificationLinkError(
  code: string | undefined,
): { title: string; description: string } | null {
  if (!code) {
    return null;
  }
  if (code === "TOKEN_EXPIRED") {
    return {
      title: "Länken har gått ut",
      description: `Länken i mejlet gäller i ${VERIFICATION_LINK_HOURS} timme. Skicka en ny här nedanför.`,
    };
  }
  return {
    title: "Länken fungerar inte",
    description:
      "Den kan ha blivit avklippt eller redan använts. Skicka en ny här nedanför.",
  };
}
