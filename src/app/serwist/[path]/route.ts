import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";

import { createSerwistRoute } from "@serwist/turbopack";

import { ROUTES } from "@/lib/routes";

// Bygger och serverar service workern på /serwist/sw.js (#35). Koden ligger i
// src/lib/pwa/sw.ts.

// Ny version av offlinesidan för varje commit, så att precachen uppdateras.
const revision =
  spawnSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf-8",
  }).stdout?.trim() || randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    swSrc: "src/lib/pwa/sw.ts",
    useNativeEsbuild: true,
    // Bara appens JS och CSS och app-ikonerna. Utan det precachas hela public/
    // (50 MB bilder).
    globPatterns: [".next/static/**/*.{js,css,woff2}", "public/icons/*.png"],
    additionalPrecacheEntries: [{ url: ROUTES.offline, revision }],
  });
