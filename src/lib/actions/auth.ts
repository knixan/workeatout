"use server";

import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { authErrorMessage, type AuthForm } from "@/lib/rules/auth-errors";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import { signInSchema, signUpSchema } from "@/lib/schemas/auth";

// Registrering, inloggning och utloggning. better-auth är "servicen" här – den
// skriver till user/account/session och sätter sessionskakan (nextCookies).
// Registrering och inloggning kräver ingen session, det är ju dit man går utan.
// Indata är `unknown`: allt från klienten valideras med zod innan det används.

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
    // Svarar likadant om e-posten redan finns (autoSignIn: false i auth.ts).
    // Headers ger better-auth IP-adressen, som rate limiting behöver.
    await auth.api.signUpEmail({
      body: { name, email, password },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("sign-up", error);
  }

  // Samma text oavsett om kontot skapades eller redan fanns.
  return success("Klart! Logga in med din e-post och ditt lösenord.");
}

export async function signIn(input: unknown): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    await auth.api.signInEmail({
      body: parsed.data,
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("sign-in", error);
  }

  return success("Välkommen!");
}

export async function signOut(): Promise<ActionResult> {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch {
    return failure();
  }
  return success("Du är utloggad");
}
