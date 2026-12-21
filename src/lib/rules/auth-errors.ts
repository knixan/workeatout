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
/**
 * Kontot är spärrat av en admin. better-auth svarar 403 (som för en obekräftad
 * e-post) först när lösenordet är rätt, så det avslöjar inget om vem som är medlem.
 */
export const ACCOUNT_BANNED =
  "Kontot är spärrat. Hör av dig till oss om du tror att det är fel.";
/** better-auths felkod för ett spärrat konto (admin-pluginet). */
export const BANNED_USER_CODE = "BANNED_USER";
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
  | "social-sign-in"
  | "resend-verification"
  | "forgot-password"
  | "reset-password"
  | "change-password"
  | "delete-account"
  | "update-name";

/**
 * Meddelandet till användaren för en HTTP-status från better-auth
 * (`APIError.statusCode`) och ev. dess felkod (`APIError.body.code`).
 * `statusCode` är `undefined` för andra fel.
 */
export function authErrorMessage(
  form: AuthForm,
  statusCode: number | undefined,
  code?: string,
): string {
  if (statusCode === 429) {
    return TOO_MANY_ATTEMPTS;
  }
  // 401: okänd e-post eller fel lösenord – better-auth skiljer inte på dem.
  if (form === "sign-in" && statusCode === 401) {
    return INVALID_CREDENTIALS;
  }
  if (form === "sign-in" && statusCode === 403) {
    return code === BANNED_USER_CODE ? ACCOUNT_BANNED : EMAIL_NOT_VERIFIED;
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

/** better-auths felkoder (`?error=`) efter inloggning med Google eller Facebook. */
const SOCIAL_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Inloggningen avbröts. Försök igen när du vill.",
  // Facebook: kontot skapades men e-posten är inte bekräftad (requireEmailVerification).
  email_not_verified:
    "Bekräfta din e-postadress först. Vi har skickat en länk till dig.",
  email_not_found:
    "Vi fick ingen e-postadress från tjänsten. Bli medlem med e-post i stället.",
  // Det finns ett konto med e-posten som inte kopplas ihop automatiskt (Facebook,
  // eller ett konto som inte är bekräftat). Säger inte mer än nödvändigt.
  account_not_linked:
    "Vi kunde inte logga in dig på det sättet. Logga in med e-post och lösenord i stället.",
  [BANNED_USER_CODE]: ACCOUNT_BANNED,
};

/**
 * Texten på /logga-in när Google- eller Facebook-inloggningen misslyckades
 * (`?error=…` från better-auth). Koden kommer från URL:en och visas aldrig
 * själv: okända koder ger det allmänna felet. `null` = inget fel.
 */
export function socialSignInErrorMessage(
  code: string | undefined,
): string | null {
  if (!code) {
    return null;
  }
  return Object.hasOwn(SOCIAL_ERROR_MESSAGES, code)
    ? SOCIAL_ERROR_MESSAGES[code]
    : GENERIC_ERROR;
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
