import "server-only";
import { z } from "zod";

// Appens miljövariabler, kontrollerade en gång när servern startar.
// Ny variabel: lägg till den här, i .env.example och i README.
// Bara variabler med NEXT_PUBLIC_ når klienten – lägg aldrig hemligheter där.

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

const schema = z.object({
  // Neons pooled-URL (värdnamnet innehåller "-pooler").
  DATABASE_URL: postgresUrl,
});

const resultat = schema.safeParse(process.env);

if (!resultat.success) {
  // Visa bara namnen på variablerna – aldrig värdena.
  const saknas = resultat.error.issues.map((i) => i.path.join(".")).join(", ");
  throw new Error(
    `Miljövariabler saknas eller är fel: ${saknas}. Se .env.example.`,
  );
}

export const env = resultat.data;
