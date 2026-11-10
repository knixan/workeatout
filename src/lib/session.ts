import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";

// Den riktiga inloggningskontrollen. Anropas i varje inloggad sida och i
// varje server action – proxy.ts ger inget skydd, den omdirigerar bara.

export const SIGN_IN_PATH = "/logga-in";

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
 */
export async function requireUser() {
  const session = await getSession();
  if (!session) {
    redirect(SIGN_IN_PATH);
  }
  return session;
}
