import type { MetadataRoute } from "next";

import { APP_MANIFEST } from "@/lib/pwa/manifest";

// /manifest.webmanifest: gör appen installerbar (#35). Next länkar den själv.
export default function manifest(): MetadataRoute.Manifest {
  return APP_MANIFEST;
}
