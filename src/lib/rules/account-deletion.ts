// Det som ska hända när ett konto raderas (GDPR). Samma hook på servern
// (src/lib/auth.ts) och i testerna (src/lib/testing/test-auth.ts), så att
// testerna bevisar att den körs. Filen får inte importera prisma, auth eller env.
import type { BetterAuthOptions } from "better-auth";

/**
 * better-auths databashook för en raderad användare. Den körs vid varje
 * radering – när användaren raderar sig själv (`deleteUser`) och när en admin
 * gör det (`removeUser`) – till skillnad från `user.deleteUser.afterDelete`,
 * som bara gäller den första. Körs efter transaktionen, när användaren är borta.
 */
export function accountDeletionHooks(
  onUserDeleted: (userId: string) => Promise<void>,
) {
  return {
    user: {
      delete: {
        after: async (user) => {
          await onUserDeleted(user.id);
        },
      },
    },
  } satisfies BetterAuthOptions["databaseHooks"];
}
