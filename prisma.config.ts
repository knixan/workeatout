// Prisma-CLI:ts config (migrate, studio, seed). Appen ansluter via src/lib/prisma.ts.
//
// Neon har två URL:er:
//   DIRECT_URL   – direkt anslutning, används här av CLI:t (migreringar behöver den)
//   DATABASE_URL – pooled (värdnamnet innehåller "-pooler"), används av appen
//
// process.env i stället för env() från prisma/config: env() kastar fel om
// variabeln saknas, och då skulle `prisma generate` (postinstall, CI) kräva en databas.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DIRECT_URL"],
  },
});
