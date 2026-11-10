"use server";

import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { authErrorMessage, type AuthForm } from "@/lib/rules/auth-errors";
import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  resendVerificationSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/schemas/auth";

// Registrering, inloggning, utloggning och nya bekräftelselänkar. better-auth
// är "servicen" här – den skriver till user/account/session och sätter
// sessionskakan (nextCookies). Bara utloggningen kräver en session.
// Indata är `unknown`: allt från klienten valideras med zod innan det används.

/** Dit länken i bekräftelsemejlet skickar användaren (fast, aldrig från klienten). */
const VERIFY_CALLBACK_URL = ROUTES.verifyEmail;

/** Fel från better-auth → ett meddelande som inte läcker detaljer. */
function authFailure(form: AuthForm, error: unknown): ActionResult {
  return failure(
    authErrorMessage(form, isAPIError(error) ? error.statusCode : undefined),
  );
}

export async function signUp(input: unknown): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { name, email, password } = parsed.data;
  try {
    // Svarar likadant om e-posten redan finns (requireEmailVerification i auth.ts).
    // Headers ger better-auth IP-adressen, som rate limiting behöver.
    await auth.api.signUpEmail({
      body: { name, email, password, callbackURL: VERIFY_CALLBACK_URL },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("sign-up", error);
  }

  // Samma text oavsett om kontot skapades eller redan fanns.
  return success("Vi har skickat ett mejl till dig");
}

export async function signIn(input: unknown): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    // callbackURL används bara om e-posten inte är bekräftad – då skickas en ny länk.
    await auth.api.signInEmail({
      body: { ...parsed.data, callbackURL: VERIFY_CALLBACK_URL },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("sign-in", error);
  }

  return success("Välkommen!");
}

export async function resendVerification(
  input: unknown,
): Promise<ActionResult> {
  const parsed = resendVerificationSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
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

export async function signOut(): Promise<ActionResult> {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch {
    return failure();
  }
  return success("Du är utloggad");
}
