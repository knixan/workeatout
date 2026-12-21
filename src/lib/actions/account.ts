"use server";

import { isAPIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { authErrorMessage, type AuthForm } from "@/lib/rules/auth-errors";
import { clientIp, type RateLimitedAction } from "@/lib/rules/rate-limit";
import {
  isRecentSignIn,
  SIGN_IN_AGAIN_TO_DELETE,
} from "@/lib/rules/session-freshness";
import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  changePasswordSchema,
  deleteAccountSchema,
  updateNameSchema,
} from "@/lib/schemas/auth";
import { getSignInMethods } from "@/lib/services/account";
import { checkRateLimit } from "@/lib/services/rate-limit";
import { requireUser } from "@/lib/session";

// Mitt konto (/konto). Alla kräver inloggning – användaren är alltid den i
// sessionen, aldrig ett id från klienten. better-auth är "servicen": den
// skriver till user, account och session och sätter kakorna (nextCookies).
//
// Ordning: 1) session, 2) zod, 3) rate limiting, 4) better-auth.

/** Gränsen per IP och per konto (e-posten från sessionen). */
async function rateLimited(
  action: RateLimitedAction,
  email: string,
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

export async function updateName(input: unknown): Promise<ActionResult> {
  await requireUser();

  const parsed = updateNameSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    await auth.api.updateUser({
      body: { name: parsed.data.name },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("update-name", error);
  }

  revalidatePath(ROUTES.account);
  return success("Namnet är sparat");
}

export async function changePassword(input: unknown): Promise<ActionResult> {
  const session = await requireUser();

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const limited = await rateLimited("change-password", session.user.email);
  if (limited) {
    return failure(limited);
  }

  try {
    // Alla andra inloggningar loggas ut – även en angripares. Den här
    // enheten får en ny session (kakan sätts av nextCookies).
    await auth.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("change-password", error);
  }

  return success("Lösenordet är bytt. Du är utloggad på dina andra enheter.");
}

export async function signOutEverywhere(): Promise<ActionResult> {
  await requireUser();

  try {
    const requestHeaders = await headers();
    // Raderar alla sessioner i databasen, men inte kakan i den här
    // webbläsaren – det gör signOut (som klarar att sessionen redan är borta).
    await auth.api.revokeSessions({ headers: requestHeaders });
    await auth.api.signOut({ headers: requestHeaders });
  } catch {
    return failure();
  }

  return success("Du är utloggad på alla enheter");
}

export async function deleteAccount(input: unknown): Promise<ActionResult> {
  const session = await requireUser();

  // Från databasen, aldrig från klienten: ett konto med lösenord kan inte
  // raderas utan lösenordet, hur formuläret än ser ut.
  const { hasPassword } = await getSignInMethods(session.user.id);

  let password: string | undefined;
  if (hasPassword) {
    const parsed = deleteAccountSchema.safeParse(input);
    if (!parsed.success) {
      return failure(parsed.error.issues[0].message);
    }
    password = parsed.data.password;
  } else if (!isRecentSignIn(new Date(session.session.createdAt))) {
    // Bara Google/Facebook (#89): inget lösenord att bekräfta med, så
    // inloggningen måste vara ny. En telefon som varit inloggad länge räcker
    // inte. (better-auth själv godtar sessioner upp till ett dygn gamla.)
    return failure(SIGN_IN_AGAIN_TO_DELETE);
  }

  const limited = await rateLimited("delete-account", session.user.email);
  if (limited) {
    return failure(limited);
  }

  try {
    // better-auth raderar direkt: sessioner, inloggningar och användaren.
    // Veckomenyn och inköpslistans val följer med (Cascade), och
    // databaseHooks i auth.ts tar bort resten. Kakan tas bort.
    await auth.api.deleteUser({
      body: password ? { password } : {},
      headers: await headers(),
    });
  } catch (error) {
    return authFailure("delete-account", error);
  }

  return success("Ditt konto och alla dina uppgifter är raderade");
}
