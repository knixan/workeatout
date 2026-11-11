import "server-only";
import { UTApi } from "uploadthing/server";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { isUploadThingFileUrl } from "@/lib/rules/upload";

// Uppladdade filer (UploadThing). Bara admin laddar upp (FileRoutern i
// src/lib/uploadthing.ts kontrollerar det), och filerna är gemensamt innehåll –
// därför tar funktionerna inget userId.
//
// Bara filer i tabellen Upload raderas hos UploadThing. UploadThing-appen kan
// delas med andra projekt, och då får vi aldrig röra deras filer.

const utapi = new UTApi({ token: env.UPLOADTHING_TOKEN });

/**
 * Registrerar en fil som just laddats upp. Anropas av FileRouterns
 * onUploadComplete – UploadThings anrop dit är signerat med API-nyckeln, så
 * nyckel och URL kommer från UploadThing och inte från webbläsaren.
 * Tål att anropas två gånger för samma fil (UploadThing kan försöka igen).
 */
export async function registerUpload(file: {
  key: string;
  url: string;
}): Promise<void> {
  if (!isUploadThingFileUrl(file.url, file.key)) {
    // Ska inte hända – i så fall har UploadThing bytt adressformat och
    // next.config.ts (remotePatterns) och regeln behöver uppdateras. Filen
    // raderas, så att den inte blir kvar hos UploadThing utan att vi vet om den.
    await utapi.deleteFiles(file.key);
    throw new Error("Okänt adressformat från UploadThing");
  }

  await prisma.upload.upsert({
    where: { key: file.key },
    create: { key: file.key, url: file.url },
    update: {},
  });
}

/**
 * Raderar en fil som inte längre används: först raden i Upload, sedan filen
 * hos UploadThing. Villkoret `recipe: null` och den främmande nyckeln
 * (Restrict) gör att en bild som ett recept använder aldrig raderas.
 *
 * Kastar aldrig – bildbytet har redan sparats, och en fil som blir kvar hos
 * UploadThing är bättre än ett fel för admin. Den loggas, så att den kan
 * raderas i UploadThings dashboard.
 */
export async function deleteUnusedUpload(key: string): Promise<void> {
  try {
    const { count } = await prisma.upload.deleteMany({
      where: { key, recipe: null },
    });
    if (count === 0) {
      // Inte vår fil, eller används av ett recept – rör den inte.
      return;
    }
    await utapi.deleteFiles(key);
  } catch {
    // Bara nyckeln loggas – den är ingen personuppgift.
    console.error(`Kunde inte radera uppladdad fil ${key} hos UploadThing`);
  }
}

/** Hur länge en uppladdad fil får vänta på att receptformuläret sparas. */
const ABANDONED_AFTER_MS = 24 * 60 * 60 * 1000;

/**
 * Raderar filer som laddats upp i receptformuläret men aldrig sparats på ett
 * recept (admin stängde fliken). Bara filer äldre än ett dygn – en admin som
 * håller på med ett recept just nu ska inte bli av med sin bild. Anropas när
 * ett recept sparas, några filer åt gången. Kastar aldrig.
 */
export async function deleteAbandonedUploads(): Promise<void> {
  let uploads: { key: string }[];
  try {
    uploads = await prisma.upload.findMany({
      where: {
        recipe: null,
        createdAt: { lt: new Date(Date.now() - ABANDONED_AFTER_MS) },
      },
      select: { key: true },
      orderBy: { createdAt: "asc" },
      take: 10,
    });
  } catch {
    console.error("Kunde inte hämta övergivna uppladdningar");
    return;
  }
  for (const { key } of uploads) {
    await deleteUnusedUpload(key);
  }
}
