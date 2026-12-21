"use server";

import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { env } from "@/lib/env";
import { authErrorMessage, type AuthForm } from "@/lib/rules/auth-errors";
import { clientIp, type RateLimitedAction } from "@/lib/rules/rate-limit";
import { safeReturnTo, withReturnTo } from "@/lib/rules/return-to";
import { configuredSocialProviders } from "@/lib/rules/social-providers";
import { withMinimumDuration } from "@/lib/rules/timing";
import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  forgotPasswordSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/schemas/auth";
import { socialSignInSchema } from "@/lib/schemas/social-providers";
import { checkRateLimit } from "@/lib/services/rate-limit";

// Registrering, inloggning (även med Google och Facebook), utloggning,
// bekräftelselänkar och lösenord.
// better-auth är "servicen" här – den skriver till user/account/session och
// sätter sessionskakan (nextCookies). Bara utloggningen kräver en session.
// Indata är `unknown`: allt från klienten valideras med zod innan det används.
//
// Ordning: 1) zod, 2) rate limiting (per IP och e-post), 3) better-auth.
// better-auths egen rate limiting gäller inte auth.api – bara /api/auth/*.

/** Dit länken i bekräftelsemejlet skickar användaren (fast, aldrig från klienten). */
const VERIFY_CALLBACK_URL = ROUTES.verifyEmail;

/**
 * Bekräftelselänken med ?till=… så att man efter bekräftelsen kommer tillbaka
 * dit man var. `returnTo` kommer från klienten och kontrolleras här igen.
 */
function verifyCallbackUrl(returnTo: unknown): string {
  return withReturnTo(VERIFY_CALLBACK_URL, safeReturnTo(returnTo));
}

/**
 * Minsta svarstid för "Glömt lösenord". Finns kontot gör better-auth en
 * databasskrivning till – utan golvet kan svarstiden avslöja vem som är medlem.
 */
const FORGOT_PASSWORD_MIN_MS = 500;

/**
 * Gränserna för formuläret. IP:n kommer från x-forwarded-for, som Vercel
 * skriver över med klientens riktiga adress. Ger ett felmeddelande eller null.
 */
async function rateLimited(
  action: RateLimitedAction,
  email?: string,
): Promise<string | null> {
  const ip = clientIp((await headers()).get("x-forwarded-for"));
  return checkRateLimit(action, { ip, email });
}

/** Fel från better-auth → ett meddelande som inte läcker detaljer. */
function authFailure(form: AuthForm, error: unknown): ActionResult {
  if (!isAPIError(error)) {
    return failure(authErrorMessage(form, undefined));
  }
  return failure(authErrorMessage(form, error.statusCode, error.body?.code));
}

export async function signUp(
  input: unknown,
  returnTo?: unknown,
): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { name, email, password } = parsed.data;
  const limited = await rateLimited("sign-up", email);
  if (limited) {
    return failure(limited);
  }

  try {
    // Svarar likadant om e-posten redan finns (requireEmailVerification i auth.ts).
    // Headers ger better-auth IP och user agent till sessionen.
    await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        callbackURL: verifyCallbackUrl(returnTo),
      },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("sign-up", error);
  }

  // Samma text oavsett om kontot skapades eller redan fanns.
  return success("Vi har skickat ett mejl till dig");
}

export async function signIn(
  input: unknown,
  returnTo?: unknown,
): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const limited = await rateLimited("sign-in", parsed.data.email);
  if (limited) {
    return failure(limited);
  }

  try {
    // callbackURL används bara om e-posten inte är bekräftad – då skickas en ny länk.
    await auth.api.signInEmail({
      body: { ...parsed.data, callbackURL: verifyCallbackUrl(returnTo) },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("sign-in", error);
  }

  return success("Välkommen!");
}

/**
 * "Fortsätt med Google/Facebook" (#89): startar inloggningen och skickar
 * webbläsaren till tjänsten. better-auth sätter en signerad state-kaka
 * (nextCookies), som callbacken kontrollerar, så ingen annan sajt kan avsluta
 * flödet åt användaren. Efteråt kommer man till `returnTo`, eller till
 * /logga-in?error=… om något gick fel. Används också på /konto för att logga
 * in igen innan ett konto utan lösenord raderas.
 */
export async function signInWithProvider(
  input: unknown,
  returnTo?: unknown,
): Promise<ActionResult> {
  const parsed = socialSignInSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }
  const { provider } = parsed.data;
  // Bara tjänster med nycklar, annars är knappen inte heller synlig.
  if (!configuredSocialProviders(env).includes(provider)) {
    return failure();
  }

  const limited = await rateLimited("social-sign-in");
  if (limited) {
    return failure(limited);
  }

  const target = safeReturnTo(returnTo);
  let url: string | undefined;
  try {
    const result = await auth.api.signInSocial({
      body: {
        provider,
        // Relativa adresser till vår egen sajt (safeReturnTo). better-auth
        // kontrollerar dem också mot trustedOrigins.
        callbackURL: target,
        errorCallbackURL: withReturnTo(ROUTES.signIn, target),
        // Vi skickar vidare själva, med redirect() nedanför.
        disableRedirect: true,
      },
      headers: await headers(),
    });
    url = result.url;
  } catch (error) {
    return authFailure("social-sign-in", error);
  }
  if (!url) {
    return failure();
  }

  // Utanför try: redirect() kastar ett eget fel som Next fångar.
  redirect(url);
}

export async function resendVerification(
  input: unknown,
): Promise<ActionResult> {
  const parsed = resendVerificationSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const limited = await rateLimited("resend-verification", parsed.data.email);
  if (limited) {
    return failure(limited);
  }

  try {
    // Utan session svarar better-auth likadant (och lika snabbt) oavsett om
    // e-posten finns, redan är bekräftad eller väntar på bekräftelse.
    await auth.api.sendVerificationEmail({
      body: { email: parsed.data.email, callbackURL: VERIFY_CALLBACK_URL },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("resend-verification", error);
  }

  return success(
    "Om adressen väntar på att bekräftas har vi skickat en ny länk.",
  );
}

export async function requestPasswordReset(
  input: unknown,
): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  // Gränsen per e-post gäller alla adresser, med eller utan konto – den
  // avslöjar inget om vilka som är medlemmar.
  const limited = await rateLimited("forgot-password", parsed.data.email);
  if (limited) {
    return failure(limited);
  }

  try {
    // Svarar likadant oavsett om e-posten finns. Mejlet skickas i bakgrunden
    // (after() i auth.ts) och golvet jämnar ut resten av tidsskillnaden.
    await withMinimumDuration(
      auth.api.requestPasswordReset({
        body: { email: parsed.data.email, redirectTo: ROUTES.resetPassword },
        headers: await headers(),
      }),
      FORGOT_PASSWORD_MIN_MS,
    );
  } catch (error) {
    return authFailure("forgot-password", error);
  }

  return success("Om adressen finns har vi skickat ett mejl");
}

export async function resetPassword(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const limited = await rateLimited("reset-password");
  if (limited) {
    return failure(limited);
  }

  try {
    // better-auth kontrollerar token, sparar lösenordet och loggar ut alla
    // sessioner (revokeSessionsOnPasswordReset) i en transaktion.
    await auth.api.resetPassword({
      body: { token: parsed.data.token, newPassword: parsed.data.password },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("reset-password", error);
  }

  return success("Lösenordet är bytt. Logga in med ditt nya lösenord.");
}

export async function signOut(): Promise<ActionResult> {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch {
    return failure();
  }
  return success("Du är utloggad");
}
