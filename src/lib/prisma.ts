import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "@/lib/env";

// En enda Prisma-klient för hela appen. I dev sparas den på globalThis,
// annars öppnar varje hot reload en ny pool med nya anslutningar.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const pool = new Pool({ connectionString: env.DATABASE_URL });

  // En ledig anslutning som tappas (t.ex. när Neon skalar ner) ger ett
  // fel på poolen. Utan lyssnare kraschar Node-processen.
  pool.on("error", (err) => {
    console.error("Databaspoolen tappade en anslutning:", err.message);
  });

  // Vercel (Fluid compute): stäng lediga anslutningar innan funktionen pausas.
  attachDatabasePool(pool);

  return new PrismaClient({
    adapter: new PrismaPg(pool),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
