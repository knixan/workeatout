// Importerar Livsmedelsverkets livsmedelsdatabas till tabellen Food (#59).
//
//   pnpm db:import-livsmedel              hämtar alla livsmedel och sparar dem
//   pnpm db:import-livsmedel -- --dry-run hämtar men sparar inget
//
// Går att köra igen när databasen uppdateras: livsmedlen hittas på
// Livsmedelsverkets nummer och skrivs över med de nya värdena. Livsmedel som
// försvunnit hos Livsmedelsverket ligger kvar – poster i matdagböcker kan
// peka på dem (och har ändå sina egna kopior av värdena).
//
// Licens: CC BY 4.0 – källhänvisningen visas i appen (LIVSMEDELSVERKET_ATTRIBUTION).
//
// Körs med tsx, utanför Next – som prisma/seed.ts: egen klient och process.env.
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import { PrismaClient } from "../src/generated/prisma/client";
import {
  LIVSMEDELSVERKET_API,
  livsmedelListSchema,
  livsmedelNutrientsSchema,
  parseLivsmedelNutrition,
  type LivsmedelListItem,
} from "../src/lib/rules/livsmedelsverket";

const dryRun = process.argv.includes("--dry-run");

/** Livsmedelsverkets API har inga kända gränser – vi frågar ändå bara några åt gången. */
const CONCURRENCY = 6;
const PAGE_SIZE = 500;

const connectionString = process.env["DIRECT_URL"];
if (!connectionString) {
  console.error("DIRECT_URL saknas i .env – se .env.example.");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function getJson(path: string): Promise<unknown> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${LIVSMEDELSVERKET_API}${path}`, {
      headers: { accept: "application/json" },
    });
    if (response.ok) {
      return response.json();
    }
    if (attempt === 3) {
      throw new Error(`${path}: HTTP ${response.status}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
  }
}

async function listFoods(): Promise<LivsmedelListItem[]> {
  const foods: LivsmedelListItem[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = livsmedelListSchema.parse(
      await getJson(`/livsmedel?offset=${offset}&limit=${PAGE_SIZE}&sprak=1`),
    );
    foods.push(...page.livsmedel);
    if (
      page.livsmedel.length === 0 ||
      foods.length >= page._meta.totalRecords
    ) {
      return foods;
    }
  }
}

/** Kör `task` för alla, högst CONCURRENCY åt gången. */
async function inParallel<T>(
  items: readonly T[],
  task: (item: T) => Promise<void>,
): Promise<void> {
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < items.length) {
        await task(items[next++]);
      }
    }),
  );
}

async function main() {
  const { host, pathname } = new URL(connectionString!);
  console.log(`Databas: ${host}${pathname}${dryRun ? " (dry run)" : ""}`);

  const foods = await listFoods();
  console.log(`${foods.length} livsmedel hos Livsmedelsverket`);

  let saved = 0;
  const skipped: string[] = [];
  let done = 0;

  await inParallel(foods, async (food) => {
    const nutrition = parseLivsmedelNutrition(
      livsmedelNutrientsSchema.parse(
        await getJson(`/livsmedel/${food.nummer}/naringsvarden?sprak=1`),
      ),
    );
    done++;
    if (done % 250 === 0) {
      console.log(`  ${done}/${foods.length}`);
    }
    if (!nutrition) {
      skipped.push(`${food.nummer} ${food.namn}`);
      return;
    }
    if (dryRun) {
      saved++;
      return;
    }
    const data = {
      name: food.namn,
      sourceVersion: food.version,
      ...nutrition,
    };
    await prisma.food.upsert({
      where: { id: food.nummer },
      create: { id: food.nummer, ...data },
      update: data,
    });
    saved++;
  });

  console.log(
    `${dryRun ? "Skulle spara" : "Sparade"} ${saved} livsmedel.` +
      (skipped.length > 0
        ? ` ${skipped.length} saknar kcal, protein, kolhydrater eller fett och hoppades över:`
        : ""),
  );
  for (const name of skipped) {
    console.log(`  ${name}`);
  }
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
