import "server-only";
import { z } from "zod";

import { isValidEncryptionKey } from "@/lib/rules/secret-encryption";

// Appens miljövariabler, kontrollerade en gång när servern startar.
// Ny variabel: lägg till den här, i .env.example och i README.
// Bara variabler med NEXT_PUBLIC_ når klienten – lägg aldrig hemligheter där.

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

/** Valfri text: saknas eller tom → undefined. */
const optionalText = z
  .string()
  .trim()
  .min(1)
  .optional()
  .or(z.literal("").transform(() => undefined));

const schema = z
  .object({
    // Neons pooled-URL (värdnamnet innehåller "-pooler").
    DATABASE_URL: postgresUrl,
    // Signerar better-auths sessionskakor. Skapa med `openssl rand -base64 32`,
    // en egen per miljö (lokalt, förhandsvisning, produktion).
    BETTER_AUTH_SECRET: z.string().min(32),
    // Appens egen adress, t.ex. http://localhost:3000. Den enda betrodda origin.
    BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
    // Resend: API-nyckel med bara "Sending access" för domänen.
    RESEND_API_KEY: z.string().startsWith("re_"),
    // Avsändaren, t.ex. "Workeatout <noreply@workeatout.se>". Tills domänen är
    // verifierad: "Workeatout <onboarding@resend.dev>" (når bara kontoägaren).
    EMAIL_FROM: z
      .string()
      .regex(
        /^(?:[^<>]+<[^<>\s@]+@[^<>\s@]+\.[^<>\s@]+>|[^<>\s@]+@[^<>\s@]+\.[^<>\s@]+)$/,
      ),
    // UploadThing (receptbilder): token från UploadThings dashboard under
    // "API Keys" – base64-kodad JSON med apiKey och appId. Den gamla
    // UPLOADTHING_SECRET (sk_live_…) fungerar inte i v7.
    UPLOADTHING_TOKEN: z.string().refine(isUploadThingToken),
    // Krypterar medlemmarnas egna Gemini-nycklar (#61). Base64 av 32 byte:
    // `openssl rand -base64 32`. En egen för Workeatout – aldrig samma som i ett
    // annat projekt. Byt nyckel: se README (Rotera krypteringsnyckeln).
    GEMINI_ENCRYPTION_KEY: z.string().refine(isValidEncryptionKey),
    GEMINI_ENCRYPTION_KEY_VERSION: z.coerce
      .number()
      .int()
      .positive()
      .default(1),
    // Bara under en rotation: den gamla nyckeln och dess version.
    GEMINI_PREVIOUS_ENCRYPTION_KEY: z
      .string()
      .refine(isValidEncryptionKey)
      .optional()
      .or(z.literal("").transform(() => undefined)),
    GEMINI_PREVIOUS_ENCRYPTION_KEY_VERSION: z.coerce
      .number()
      .int()
      .positive()
      .optional()
      .or(z.literal("").transform(() => undefined)),
    // Modellen som uppskattar maten. Se Geminis modellista innan du byter.
    GEMINI_MODEL: z
      .string()
      .trim()
      // Ett modell-id: "gemini-3.6-flash". Fångar stavfel som "-gemini-…".
      .regex(/^gemini-[a-z0-9][a-z0-9.-]*$/)
      .default("gemini-3.6-flash")
      .or(z.literal("").transform(() => "gemini-3.6-flash")),
    // Logga in med Google och Facebook (#89). Valfria: utan dem visas ingen
    // knapp. Id och hemlighet hör ihop: båda eller ingen. Redirect-URI hos
    // tjänsten: <BETTER_AUTH_URL>/api/auth/callback/google (resp. facebook).
    GOOGLE_CLIENT_ID: optionalText,
    GOOGLE_CLIENT_SECRET: optionalText,
    FACEBOOK_CLIENT_ID: optionalText,
    FACEBOOK_CLIENT_SECRET: optionalText,
  })
  .superRefine((value, ctx) => {
    for (const [id, secret] of [
      ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      ["FACEBOOK_CLIENT_ID", "FACEBOOK_CLIENT_SECRET"],
    ] as const) {
      if (Boolean(value[id]) !== Boolean(value[secret])) {
        ctx.addIssue({
          code: "custom",
          path: [value[id] ? secret : id],
          message: "Båda behövs",
        });
      }
    }
  });

function isUploadThingToken(value: string): boolean {
  try {
    const token: unknown = JSON.parse(
      Buffer.from(value, "base64").toString("utf8"),
    );
    return (
      typeof token === "object" &&
      token !== null &&
      "apiKey" in token &&
      "appId" in token &&
      typeof token.apiKey === "string" &&
      typeof token.appId === "string"
    );
  } catch {
    return false;
  }
}

const resultat = schema.safeParse(process.env);

if (!resultat.success) {
  // Visa bara namnen på variablerna – aldrig värdena.
  const saknas = resultat.error.issues.map((i) => i.path.join(".")).join(", ");
  throw new Error(
    `Miljövariabler saknas eller är fel: ${saknas}. Se .env.example.`,
  );
}

export const env = resultat.data;
