import { createRouteHandler } from "uploadthing/next";

import { env } from "@/lib/env";
import { uploadRouter } from "@/lib/uploadthing";

// UploadThings route handler: GET ger routerns inställningar till klienten,
// POST tar emot uppladdningsförfrågan (bara admin, se middleware) och
// UploadThings signerade anrop när filen är uppladdad.
export const { GET, POST } = createRouteHandler({
  router: uploadRouter,
  config: { token: env.UPLOADTHING_TOKEN },
});
