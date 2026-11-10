// Konton: gränser och zod-scheman för registrering och inloggning.
// Samma scheman i formulären (klient) och i server actions (server), och samma
// lösenordsgränser i better-auth (src/lib/auth.ts) – ändra bara här.
import { z } from "zod";

/** better-auths standard är 8. NIST rekommenderar minst 8 och att långa lösenord tillåts. */
export const PASSWORD_MIN_LENGTH = 8;
/** Övre gräns så att ingen kan skicka in ett jättelångt lösenord och låta servern hasha det. */
export const PASSWORD_MAX_LENGTH = 128;
export const NAME_MAX_LENGTH = 80;
/** Längsta möjliga e-postadress enligt standarden (RFC 5321). */
export const EMAIL_MAX_LENGTH = 254;

/** Trimmad och med gemener – "Anna@Exempel.se " och "anna@exempel.se" är samma konto. */
const emailSchema = z
  .string("Skriv din e-postadress")
  .trim()
  .toLowerCase()
  .min(1, "Skriv din e-postadress")
  .max(EMAIL_MAX_LENGTH, "E-postadressen är för lång")
  .pipe(z.email("Skriv en giltig e-postadress, t.ex. namn@exempel.se"));

// Lösenord trimmas aldrig – mellanslag får vara en del av lösenordet.

export const signUpSchema = z.object({
  name: z
    .string("Skriv ditt namn")
    .trim()
    .min(1, "Skriv ditt namn")
    .max(NAME_MAX_LENGTH, `Namnet får vara högst ${NAME_MAX_LENGTH} tecken`),
  email: emailSchema,
  password: z
    .string("Välj ett lösenord")
    .min(
      PASSWORD_MIN_LENGTH,
      `Lösenordet måste vara minst ${PASSWORD_MIN_LENGTH} tecken`,
    )
    .max(
      PASSWORD_MAX_LENGTH,
      `Lösenordet får vara högst ${PASSWORD_MAX_LENGTH} tecken`,
    ),
  // En ikryssad ruta skickar "on" i formuläret, en tom skickar ingenting.
  acceptTerms: z.preprocess(
    (value) => value === "on" || value === true,
    z.literal(true, "Du behöver godkänna villkoren och integritetspolicyn"),
  ),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

/**
 * Inloggningen kollar inte minsta längd – ett felaktigt lösenord ska ge samma
 * svar som en okänd e-post ("Fel e-post eller lösenord"), inte en egen ledtråd.
 */
export const signInSchema = z.object({
  email: emailSchema,
  password: z
    .string("Skriv ditt lösenord")
    .min(1, "Skriv ditt lösenord")
    .max(PASSWORD_MAX_LENGTH, "Fel e-post eller lösenord"),
});

export type SignInInput = z.infer<typeof signInSchema>;

/** "Skicka igen" – en ny länk för att bekräfta e-postadressen. */
export const resendVerificationSchema = z.object({ email: emailSchema });

export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
