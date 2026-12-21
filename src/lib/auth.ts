import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { after } from "next/server";

import {
  sendExistingAccountEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "@/lib/email";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { accountDeletionHooks } from "@/lib/rules/account-deletion";
import {
  PASSWORD_RESET_LINK_HOURS,
  VERIFICATION_LINK_HOURS,
} from "@/lib/rules/email-content";
import { publicAuthRoutesOnly } from "@/lib/rules/auth-http";
import { oauthTokenHooks } from "@/lib/rules/oauth-tokens";
import { adminPluginOptions } from "@/lib/rules/permissions";
import { sessionOptions } from "@/lib/rules/retention";
import { socialProviderOptions } from "@/lib/rules/social-providers";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/schemas/auth";
import { deleteAccountLeftovers } from "@/lib/services/account";

// better-auth på servern. Tabellerna (user, session, account, verification)
// genereras till prisma/schema.prisma med `pnpm dlx auth@1.7 generate`.
// Nya fält på användaren: lägg dem både i schemat och i `user.additionalFields`
// – med `input: false` om klienten inte får sätta dem. `role`, `banned` m.fl.
// kommer från admin-pluginet, som redan har `input: false` på dem.

export const auth = betterAuth({
  appName: "Workeatout",
  // Hemligheten signerar sessionskakorna. Lång, slumpad och olika per miljö.
  secret: env.BETTER_AUTH_SECRET,
  // Sätts uttryckligen – annars gissar better-auth adressen från anropet.
  baseURL: env.BETTER_AUTH_URL,
  // Bara den egna adressen. Origin-kontrollen stoppar CSRF från andra sajter.
  trustedOrigins: [env.BETTER_AUTH_URL],

  // Transaktioner: vid lösenordsbyte förbrukas länken, sessionerna loggas ut
  // och lösenordet sparas tillsammans – går något fel ändras ingenting.
  database: prismaAdapter(prisma, {
    provider: "postgresql",
    transaction: true,
  }),

  // Rate limiting för anrop direkt till /api/auth/*. Räknas även för vägar
  // som sedan svarar 404 (publicAuthRoutesOnly körs efter räknaren). Gäller
  // inte auth.api från server actions – de har egna gränser
  // (src/lib/services/rate-limit.ts). Databasen i stället för minnet: på
  // Vercel delar instanserna inte minne.
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
  },

  advanced: {
    // Vercel skriver över x-forwarded-for med klientens adress, så headern
    // går inte att förfalska där. Samma header som våra egna gränser läser.
    ipAddress: { ipAddressHeaders: ["x-forwarded-for"] },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
    // Man loggar inte in förrän e-posten är bekräftad. Det gör också att
    // registreringen svarar likadant (200) oavsett om e-posten redan finns –
    // ingen kan ta reda på vilka som är medlemmar.
    requireEmailVerification: true,
    // Samma skydd även om verifieringen skulle stängas av.
    autoSignIn: false,
    // Den som registrerar sig med en e-post som redan har ett konto får samma
    // svar som alla andra – kontoägaren får i stället ett mejl om det.
    onExistingUserSignUp: async ({ user }) => {
      after(() => sendExistingAccountEmail(user.email, user.name));
    },
    // Glömt lösenord: länken skickas i bakgrunden, som bekräftelsemejlet.
    // better-auth svarar likadant oavsett om e-posten finns.
    sendResetPassword: async ({ user, url }) => {
      after(() => sendPasswordResetEmail(user.email, url));
    },
    // Sekunder. Samma som texten i mejlet (PASSWORD_RESET_LINK_HOURS).
    resetPasswordTokenExpiresIn: PASSWORD_RESET_LINK_HOURS * 60 * 60,
    // Byter man lösenord loggas alla inloggningar ut – även en angripares.
    revokeSessionsOnPasswordReset: true,
  },

  // Logga in med Google och Facebook (#89), bara de som har nycklar i .env.
  // Starten går via vår action (signInWithProvider), bara callbacken är
  // öppen över HTTP (auth-http.ts). Facebook kräver bekräftad e-post.
  socialProviders: socialProviderOptions(env),

  account: {
    // Tjänstens tokens används aldrig och sparas inte (oauthTokenHooks), så
    // det finns inget att uppdatera vid nästa inloggning.
    updateAccountOnSignIn: false,
    accountLinking: {
      enabled: true,
      // Google-inloggning med samma e-post som ett befintligt konto kopplas
      // ihop, men bara om Google har bekräftat e-posten och vårt konto också är
      // bekräftat (requireLocalEmailVerified, standard i better-auth).
      // Facebook bekräftar inte e-posten och kopplas aldrig ihop automatiskt:
      // annars kunde någon ta över ett konto med en påhittad Facebook-e-post.
      trustedProviders: ["google"],
    },
  },

  // Hur länge en inloggning gäller. Står i integritetspolicyn – ändra i
  // src/lib/rules/retention.ts, inte här.
  session: sessionOptions,

  user: {
    // Mitt konto: radera kontot (GDPR). Går bara via deleteAccount i
    // src/lib/actions/account.ts, som skickar lösenordet, eller för ett konto
    // utan lösenord (Google, Facebook) kräver en inloggning de senaste 10
    // minuterna. En upplåst inloggad telefon räcker inte för att radera kontot.
    deleteUser: { enabled: true },
  },

  // Städar efter varje raderat konto – både när användaren raderar sig själv
  // och när en admin gör det (removeUser). Resten följer med via Cascade.
  // oauthTokenHooks: Googles och Facebooks tokens sparas aldrig i `account`.
  databaseHooks: {
    ...accountDeletionHooks(deleteAccountLeftovers),
    ...oauthTokenHooks(),
  },

  emailVerification: {
    // Skickas utan att svaret väntar på mejlet: annars tar en ny e-post
    // längre tid än en som redan finns, och det avslöjar vem som är medlem.
    // `after()` gör att Vercel låter funktionen leva tills mejlet har gått iväg.
    sendVerificationEmail: async ({ user, url }) => {
      after(() => sendVerificationEmail(user.email, url));
    },
    sendOnSignUp: true,
    // En overifierad som försöker logga in (med rätt lösenord) får en ny länk.
    sendOnSignIn: true,
    // Länken i mejlet loggar in direkt.
    autoSignInAfterVerification: true,
    // Sekunder. Samma som texten i mejlet (VERIFICATION_LINK_HOURS).
    expiresIn: VERIFICATION_LINK_HOURS * 60 * 60,
  },

  // "info" och "debug" skriver ut e-postadresser (t.ex. vid registrering med
  // en e-post som redan finns). Användardata loggas aldrig – höj inte nivån.
  logger: { level: "warn" },

  telemetry: { enabled: false },

  plugins: [
    // Rollerna user och admin. Behörigheterna (utan impersonering) finns i
    // src/lib/rules/permissions.ts. Rollen kan inte sättas vid registrering
    // eller via updateUser – bara av en admin (setRole) eller med CLI:t
    // (create-admin, se README).
    admin(adminPluginOptions),
    // Över HTTP (/api/auth/*) går bara länkarna i mejlen och Googles och
    // Facebooks callback att öppna. Allt annat
    // (registrering, inloggning, /delete-user, /update-user, /admin/* …) går
    // bara via våra server actions, med zod, rate limiting och lösenord.
    publicAuthRoutesOnly(),
    // nextCookies måste ligga sist: den sätter kakorna när better-auth anropas
    // från en server action (t.ex. inloggning och utloggning).
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
