import "server-only";
import { z } from "zod";

// Appens miljövariabler, kontrollerade en gång när servern startar.
// Ny variabel: lägg till den här, i .env.example och i README.
// Bara variabler med NEXT_PUBLIC_ når klienten – lägg aldrig hemligheter där.

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

const schema = z.object({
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
