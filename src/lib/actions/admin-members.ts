"use server";

import { isAPIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";
import { canManageMember } from "@/lib/rules/members";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  MEMBER_ERRORS,
  memberIdSchema,
  setMemberRoleSchema,
} from "@/lib/schemas/member";
import { requireAdmin } from "@/lib/session";

// Medlemmar i admin (/admin/medlemmar). Varje action kräver admin – inte bara
// sidan (admin-guard.test.ts kontrollerar det). better-auths admin-plugin är
// "servicen": den kontrollerar behörigheten igen, loggar ut den som spärras
// och raderar sessioner och inloggningar. Städningen efter ett raderat konto
// körs av databaseHooks i src/lib/auth.ts – samma som när medlemmen raderar
// sig själv.
//
// Ordning: 1) admin, 2) zod, 3) inte sig själv, 4) better-auth, 5) revalidatePath.

/** Fel från better-auth → ett meddelande som inte läcker detaljer. */
function memberFailure(error: unknown): ActionResult {
  if (isAPIError(error) && error.statusCode === 404) {
    return failure(MEMBER_ERRORS.notFound);
  }
  return failure();
}

/** Listan och översiktens siffror (antal medlemmar) ändras. */
function revalidateMembers() {
  revalidatePath(ROUTES.admin, "layout");
}

export async function setMemberRole(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();

  const parsed = setMemberRoleSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { userId, role } = parsed.data;
  // better-auths setRole stoppar inte en admin som tar bort sin egen roll.
  if (!canManageMember(session.user.id, userId)) {
    return failure(MEMBER_ERRORS.self);
  }

  try {
    await auth.api.setRole({
      body: { userId, role },
      headers: await headers(),
    });
  } catch (error) {
    return memberFailure(error);
  }

  revalidateMembers();
  return success(
    role === "admin"
      ? "Medlemmen är nu admin"
      : "Medlemmen är inte längre admin",
  );
}

export async function banMember(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();

  const parsed = memberIdSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { userId } = parsed.data;
  if (!canManageMember(session.user.id, userId)) {
    return failure(MEMBER_ERRORS.self);
  }

  try {
    // Spärrar tills vidare och raderar alla medlemmens sessioner – medlemmen
    // loggas ut överallt och kan inte logga in igen förrän spärren hävs.
    await auth.api.banUser({ body: { userId }, headers: await headers() });
  } catch (error) {
    return memberFailure(error);
  }

  revalidateMembers();
  return success("Medlemmen är spärrad och utloggad överallt");
}

export async function unbanMember(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();

  const parsed = memberIdSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { userId } = parsed.data;
  if (!canManageMember(session.user.id, userId)) {
    return failure(MEMBER_ERRORS.self);
  }

  try {
    await auth.api.unbanUser({ body: { userId }, headers: await headers() });
  } catch (error) {
    return memberFailure(error);
  }

  revalidateMembers();
  return success("Spärren är hävd");
}

export async function signOutMember(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();

  const parsed = memberIdSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { userId } = parsed.data;
  // Sig själv loggar man ut på /konto ("Logga ut på alla enheter").
  if (!canManageMember(session.user.id, userId)) {
    return failure(MEMBER_ERRORS.self);
  }

  try {
    await auth.api.revokeUserSessions({
      body: { userId },
      headers: await headers(),
    });
  } catch (error) {
    return memberFailure(error);
  }

  return success("Medlemmen är utloggad på alla enheter");
}

export async function removeMember(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();

  const parsed = memberIdSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const { userId } = parsed.data;
  if (!canManageMember(session.user.id, userId)) {
    return failure(MEMBER_ERRORS.self);
  }

  try {
    // Raderar sessioner, inloggningar och användaren. Veckomenyn och
    // inköpslistans val följer med (Cascade), databaseHooks tar resten.
    await auth.api.removeUser({ body: { userId }, headers: await headers() });
  } catch (error) {
    return memberFailure(error);
  }

  revalidateMembers();
  return success("Kontot och alla medlemmens uppgifter är raderade");
}
