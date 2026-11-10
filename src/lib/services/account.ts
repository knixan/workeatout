import "server-only";

import { prisma } from "@/lib/prisma";

// Radering av konto (GDPR: rätten att bli raderad). better-auth raderar
// sessioner, inloggningar (account) och användaren. Resten följer med via
// `onDelete: Cascade` i schemat: veckomenyn, dess rader och inköpslistans val.
// Det enda som inte hänger på användaren är rader i `verification`.

/**
 * Tar bort det som better-auth lämnar kvar efter en raderad användare:
 * oanvända länkar för att återställa lösenordet. De sparar användarens id
 * (`value`) och skulle annars ligga kvar tills någon försöker använda dem.
 * Anropas av better-auth efter varje raderat konto – av användaren själv eller
 * av en admin (`databaseHooks` i src/lib/auth.ts, se accountDeletionHooks).
 */
export async function deleteAccountLeftovers(userId: string): Promise<void> {
  await prisma.verification.deleteMany({
    where: { value: userId, identifier: { startsWith: "reset-password:" } },
  });
}
