import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";
import { isAdmin } from "@/lib/rules/permissions";
import { withReturnTo } from "@/lib/rules/return-to";

// Den riktiga inloggningskontrollen. Anropas i varje inloggad sida och i
// varje server action – proxy.ts ger inget skydd, den omdirigerar bara.

/**
 * Sessionen för det här anropet, eller null. `cache` gör att flera anrop
 * under samma rendering (layout, sida, komponenter) bara frågar databasen en gång.
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

/**
 * Kräver inloggning: ger sessionen eller skickar till inloggningen.
 * Användar-id ska alltid tas härifrån – aldrig från formulär eller URL.
 * Sidor skickar med sin adress (`returnTo`), så att man kommer tillbaka dit
 * efter inloggningen. Actions anropar utan – där finns ingen sida att återvända till.
 */
export async function requireUser(returnTo?: string) {
  const session = await getSession();
  if (!session) {
    redirect(withReturnTo(ROUTES.signIn, returnTo));
  }
  return session;
}

/**
 * Kräver admin: ger sessionen, skickar utloggade till inloggningen och visar
 * 404 för alla andra – så att ingen kan se att adminsidorna finns.
 * Anropas i varje adminsida och varje admin-action, inte bara i layouten.
 * Rollen läses från databasen vid varje anrop (ingen cookie-cache), så en
 * borttagen admin-roll gäller direkt.
 */
export async function requireAdmin() {
  const session = await requireUser();
  if (!isAdmin(session.user.role)) {
    notFound();
  }
  return session;
}
