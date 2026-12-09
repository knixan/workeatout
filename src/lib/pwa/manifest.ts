import type { MetadataRoute } from "next";

import { ROUTES } from "@/lib/routes";

// Samma färg som navbaren och webbläsarens list (viewport.themeColor i layouten).
export const APP_THEME_COLOR = "#052310";

/**
 * Webbappens manifest (#35). Ligger här och inte i src/app/manifest.ts, så att
 * testet kan läsa det. PWABuilder och Android-appen i Google Play
 * (paket-id se.workeatout.app) bygger på det.
 */
export const APP_MANIFEST = {
  id: "/",
  name: "Workeatout",
  short_name: "Workeatout",
  description: "Träning och kost: veckomeny, inköpslista och matdagbok.",
  lang: "sv",
  dir: "ltr",
  // Matdagboken är det man öppnar oftast. Den som inte är inloggad skickas
  // till inloggningen och kommer tillbaka hit efteråt (proxy.ts).
  start_url: ROUTES.diary,
  scope: "/",
  display: "standalone",
  orientation: "portrait",
  theme_color: APP_THEME_COLOR,
  background_color: APP_THEME_COLOR,
  categories: ["health", "food", "fitness", "lifestyle"],
  icons: [
    {
      src: "/icons/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/icons/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
    {
      // Hel bakgrund och loggan inom den mittersta cirkeln: Android beskär den.
      src: "/icons/icon-maskable-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
} satisfies MetadataRoute.Manifest;
