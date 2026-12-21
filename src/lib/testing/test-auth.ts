// better-auth för tester: minnet som databas och samma regler som appen
// (src/lib/auth.ts) där de spelar roll för behörighet och konton. auth.ts går
// inte att importera i tester (server-only, env, Prisma). Används bara av
// *.test.ts – aldrig av appen.
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { admin } from "better-auth/plugins";

import { accountDeletionHooks } from "@/lib/rules/account-deletion";
import { publicAuthRoutesOnly } from "@/lib/rules/auth-http";
import { oauthTokenHooks } from "@/lib/rules/oauth-tokens";
import { adminPluginOptions } from "@/lib/rules/permissions";
import { sessionOptions } from "@/lib/rules/retention";

type Row = Record<string, unknown>;

export const TEST_PASSWORD = "langtlosenord123";

export function createTestAuth() {
  const db: Record<string, Row[]> = {
    user: [],
    session: [],
    account: [],
    verification: [],
  };

  /** Id:n som städningen efter raderade konton har körts för (deleteAccountLeftovers i appen). */
  const cleanedUp: string[] = [];

  const auth = betterAuth({
    secret: "testhemlighet-som-ar-minst-trettiotva-tecken-lang",
    baseURL: "http://localhost:3000",
    database: memoryAdapter(db),
    emailAndPassword: { enabled: true },
    session: sessionOptions,
    user: { deleteUser: { enabled: true } },
    databaseHooks: {
      ...accountDeletionHooks(async (userId) => {
        cleanedUp.push(userId);
      }),
      ...oauthTokenHooks(),
    },
    rateLimit: { enabled: false },
    logger: { disabled: true },
    telemetry: { enabled: false },
    plugins: [admin(adminPluginOptions), publicAuthRoutesOnly()],
  });

  /** Headers med kakan från ett svar – "inloggad som" i nästa anrop. */
  function cookieFrom(responseHeaders: Headers): Headers {
    const cookie = responseHeaders.get("set-cookie")?.split(";")[0] ?? "";
    return new Headers({ cookie });
  }

  /** Registrerar och ger headers som är inloggade som användaren. */
  async function signUp(email: string, extra: Row = {}): Promise<Headers> {
    const { headers } = await auth.api.signUpEmail({
      body: { email, password: TEST_PASSWORD, name: "Anna", ...extra },
      returnHeaders: true,
    });
    return cookieFrom(headers);
  }

  /** Loggar in igen – en ny session, som från en annan enhet. */
  async function signIn(
    email: string,
    password = TEST_PASSWORD,
  ): Promise<Headers> {
    const { headers } = await auth.api.signInEmail({
      body: { email, password },
      returnHeaders: true,
    });
    return cookieFrom(headers);
  }

  function findUser(email: string): Row | undefined {
    return db.user.find((u) => u.email === email);
  }

  /** Gör användaren till admin direkt i databasen, som create-admin. */
  function makeAdmin(email: string): void {
    findUser(email)!.role = "admin";
  }

  return { auth, db, cleanedUp, signUp, signIn, findUser, makeAdmin };
}
