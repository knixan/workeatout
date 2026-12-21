// Inloggning med Google och Facebook (#89): better-auth sparar annars
// tjänstens access-, refresh- och id-token på raden i `account`. Appen
// använder dem aldrig (vi hämtar inget från Google eller Facebook efter
// inloggningen), så de sparas inte: en token som inte finns kan inte läcka.
// Ren funktion och hook, samma i appen (src/lib/auth.ts) och i testerna.
import type { BetterAuthOptions } from "better-auth";

/** E-post och lösenord. Den raden har inga tokens, bara lösenordshashen. */
const CREDENTIAL_PROVIDER = "credential";

const TOKEN_FIELDS = [
  "accessToken",
  "refreshToken",
  "idToken",
  "accessTokenExpiresAt",
  "refreshTokenExpiresAt",
] as const;

/**
 * Raden utan tjänstens tokens. Lösenordsraden lämnas som den är. Bara fält
 * som finns töms: en uppdatering innehåller bara det som ändras (t.ex. ett
 * nytt lösenord, utan providerId), och den ska inte få några nya fält.
 */
export function withoutOAuthTokens<T extends Record<string, unknown>>(
  account: T,
): T {
  if (account.providerId === CREDENTIAL_PROVIDER) {
    return account;
  }
  const copy: Record<string, unknown> = { ...account };
  for (const field of TOKEN_FIELDS) {
    if (field in copy) {
      copy[field] = null;
    }
  }
  return copy as T;
}

/** better-auths databashook för `account`: tömmer tokens innan raden skrivs. */
export function oauthTokenHooks() {
  return {
    account: {
      create: {
        before: async (account) => ({ data: withoutOAuthTokens(account) }),
      },
      update: {
        before: async (account) => ({ data: withoutOAuthTokens(account) }),
      },
    },
  } satisfies BetterAuthOptions["databaseHooks"];
}
