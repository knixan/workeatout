// Engångsskript (committas inte): laddar upp urklippen från collaget och
// kopplar dem till recept som saknar bild. Utan --run visas bara planen.
import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";
import { UTApi } from "uploadthing/server";

import { PrismaClient } from "./src/generated/prisma/client";
import { isUploadThingFileUrl } from "./src/lib/rules/upload";

const DIR = "C:/Users/Josef/Pictures/workeatout-receptbilder";
const run = process.argv.includes("--run");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});
const utapi = new UTApi({ token: process.env.UPLOADTHING_TOKEN });

const files = readdirSync(DIR).filter(
  (f) => f.endsWith(".jpg") && !f.includes("OSAKER"),
);
const plan: { file: string; slug: string }[] = [];
for (const file of files) {
  const slug = file.replace(/^\d+-/, "").replace(/\.jpg$/, "");
  const recipe = await prisma.recipe.findUnique({
    where: { slug },
    select: { imageKey: true },
  });
  if (!recipe) console.log(`saknas i databasen: ${slug}`);
  else if (recipe.imageKey) console.log(`har redan bild:     ${slug}`);
  else plan.push({ file, slug });
}
console.log(`\nLaddas upp och kopplas (${plan.length}):`);
for (const p of plan) console.log(`  ${p.slug}`);

if (run) {
  for (const { file, slug } of plan) {
    const blob = new File([readFileSync(path.join(DIR, file))], `${slug}.jpg`, {
      type: "image/jpeg",
    });
    const res = await utapi.uploadFiles(blob);
    if (res.error || !isUploadThingFileUrl(res.data.ufsUrl, res.data.key)) {
      console.log(`FEL vid uppladdning: ${slug}`);
      if (res.data) await utapi.deleteFiles(res.data.key);
      continue;
    }
    const { key, ufsUrl } = res.data;
    await prisma.$transaction([
      prisma.upload.create({ data: { key, url: ufsUrl } }),
      // Bara om receptet fortfarande saknar bild.
      prisma.recipe.updateMany({
        where: { slug, imageKey: null },
        data: { imageKey: key },
      }),
    ]);
    console.log(`klar: ${slug}`);
  }
}
await prisma.$disconnect();
