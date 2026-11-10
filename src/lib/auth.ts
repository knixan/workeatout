import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/schemas/auth";

// better-auth på servern. Tabellerna (user, session, account, verification)
// genereras till prisma/schema.prisma med `pnpm dlx auth@1.7 generate`.
// Nya fält på användaren: lägg dem både i schemat och i `user.additionalFields`
// – med `input: false` om klienten inte får sätta dem (t.ex. role).

export const auth = betterAuth({
  appName: "Workeatout",
  // Hemligheten signerar sessionskakorna. Lång, slumpad och olika per miljö.
  secret: env.BETTER_AUTH_SECRET,
  // Sätts uttryckligen – annars gissar better-auth adressen från anropet.
  baseURL: env.BETTER_AUTH_URL,
  // Bara den egna adressen. Origin-kontrollen stoppar CSRF från andra sajter.
  trustedOrigins: [env.BETTER_AUTH_URL],

  database: prismaAdapter(prisma, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
    // Ingen automatisk inloggning efter registrering. Då svarar better-auth
    // likadant (200) oavsett om e-posten redan finns – ingen kan ta reda på
    // vilka som är medlemmar. Med e-postverifiering (#10) tar
    // requireEmailVerification över samma skydd.
    autoSignIn: false,
    // Byter man lösenord ska andra inloggade enheter loggas ut.
    revokeSessionsOnPasswordReset: true,
  },

  // "info" och "debug" skriver ut e-postadresser (t.ex. vid registrering med
  // en e-post som redan finns). Användardata loggas aldrig – höj inte nivån.
  logger: { level: "warn" },

  telemetry: { enabled: false },

  // nextCookies måste ligga sist: den sätter kakorna när better-auth anropas
  // från en server action (t.ex. inloggning och utloggning).
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
