// Seed: lägger in ingredienser och recept (v1, fler recept och kalla såser)
// från prisma/seed-data/.
//
//   pnpm db:seed                 skapar det som saknas
//   pnpm db:seed -- --dry-run    visar bara vad som skulle skapas
//
// Skapar bara det som saknas (recept på slug, ingredienser på namn) och ändrar
// aldrig befintliga rader – det admin har ändrat skrivs inte över. Prisma 7
// kör aldrig seed automatiskt (inte i migrate dev/reset eller vid bygget), så
// seed mot produktion sker bara när någon kör kommandot med produktionens URL.
//
// Körs av Prisma CLI med tsx, utanför Next. Därför en egen klient (src/lib/prisma.ts
// har server-only) och process.env i stället för env.ts – som i prisma.config.ts.
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { SEED_INGREDIENTS } from "./seed-data/ingredients";
import { SEED_RECIPES } from "./seed-data/recipes";
import { planSeed } from "./seed-plan";

const dryRun = process.argv.includes("--dry-run");

const connectionString = process.env["DIRECT_URL"];
if (!connectionString) {
  console.error("DIRECT_URL saknas i .env – se .env.example.");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  // Visa vart seed skriver, så att man ser om det är fel databas.
  const { host, pathname } = new URL(connectionString!);
  console.log(`Databas: ${host}${pathname}${dryRun ? " (dry run)" : ""}`);

  const [ingredients, recipes] = await Promise.all([
    prisma.ingredient.findMany({ select: { name: true, unit: true } }),
    prisma.recipe.findMany({ select: { slug: true } }),
  ]);

  const plan = planSeed(
    { ingredients: SEED_INGREDIENTS, recipes: SEED_RECIPES },
    {
      ingredientUnits: new Map(ingredients.map((i) => [i.name, i.unit])),
      recipeSlugs: new Set(recipes.map((r) => r.slug)),
    },
  );

  if (plan.unitConflicts.length > 0) {
    console.error(
      "Ingredienser har en annan enhet i databasen än i seed-datan:",
    );
    for (const c of plan.unitConflicts) {
      console.error(
        `  ${c.name}: ${c.databaseUnit} i databasen, ${c.seedUnit} i seed-datan`,
      );
    }
    throw new Error(
      "Inget skapades. Rätta enheten i seed-datan eller i admin.",
    );
  }

  console.log(
    `Ingredienser: ${plan.ingredientsToCreate.length} nya, ${ingredients.length} fanns redan.`,
  );
  console.log(
    `Recept: ${plan.recipesToCreate.length} nya, ${plan.skippedRecipes.length} fanns redan (lämnas orörda).`,
  );
  if (dryRun) return;

  // skipDuplicates: skapar inte en ingrediens som hunnit skapas sedan läsningen.
  await prisma.ingredient.createMany({
    data: plan.ingredientsToCreate,
    skipDuplicates: true,
  });

  const ingredientIds = new Map(
    (
      await prisma.ingredient.findMany({
        where: { name: { in: Object.keys(SEED_INGREDIENTS) } },
        select: { id: true, name: true },
      })
    ).map((i) => [i.name, i.id]),
  );

  // Ett recept i taget: varje create (med sina rader) är en egen transaktion.
  // Avbryts körningen fortsätter nästa körning där den slutade.
  for (const recipe of plan.recipesToCreate) {
    const { ingredients: rows, ...fields } = recipe;
    await prisma.recipe.create({
      data: {
        ...fields,
        // Recepten i seed-datan är granskade och visas direkt.
        published: true,
        ingredients: {
          create: rows.map(([name, amount, note], position) => ({
            ingredientId: ingredientIds.get(name)!,
            // Sträng, så att Decimal sparas exakt (som amountSchema).
            amount: amount === null ? null : String(amount),
            note: note ?? null,
            position,
          })),
        },
      },
    });
  }

  console.log("Klart.");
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
