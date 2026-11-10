import "server-only";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

import { auth } from "@/lib/auth";
import { isAdmin } from "@/lib/rules/permissions";
import {
  RECIPE_IMAGE_MAX_SIZE,
  RECIPE_IMAGE_TYPES,
} from "@/lib/schemas/upload";
import { registerUpload } from "@/lib/services/uploads";

// UploadThings FileRouter: vem som får ladda upp vad. Route handlern ligger i
// src/app/api/uploadthing/route.ts, klientens hook i uploadthing-client.ts.
//
// Flödet: 1) webbläsaren frågar /api/uploadthing → middleware kräver admin och
// kontrollerar filen, 2) webbläsaren laddar upp direkt till UploadThing,
// 3) UploadThing anropar /api/uploadthing (signerat) → onUploadComplete
// registrerar filen i Upload, 4) formuläret skickar filens nyckel till en
// server action, som bara godtar registrerade filer.

const f = createUploadthing();

export const uploadRouter = {
  recipeImage: f({
    image: { maxFileSize: RECIPE_IMAGE_MAX_SIZE, maxFileCount: 1 },
  })
    .middleware(async ({ req, files }) => {
      // requireAdmin() går inte här – den omdirigerar i stället för att kasta
      // ett fel som UploadThing kan skicka till klienten. Samma kontroll.
      const session = await auth.api.getSession({ headers: req.headers });
      if (!session || !isAdmin(session.user.role)) {
        throw new UploadThingError({
          code: "FORBIDDEN",
          message: "Bara admin kan ladda upp bilder",
        });
      }

      // "image" släpper igenom alla bildtyper – bara foton, inte SVG.
      const allowed = RECIPE_IMAGE_TYPES as readonly string[];
      if (files.some((file) => !allowed.includes(file.type))) {
        throw new UploadThingError({
          code: "BAD_REQUEST",
          message: "Fel filtyp",
        });
      }

      // Inget om användaren sparas med filen.
      return {};
    })
    .onUploadComplete(async ({ file }) => {
      await registerUpload({ key: file.key, url: file.ufsUrl });
      // Skickas till klienten (onClientUploadComplete → serverData).
      return { key: file.key };
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
