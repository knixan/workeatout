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
  // Visas i Chromes installationsruta på Android och i PWABuilder. Tagna i
  // mobilvy (390 px, 3x) med ett testkonto, utan riktiga uppgifter.
  screenshots: [
    {
      src: "/screenshots/dagbok.webp",
      sizes: "1170x2532",
      type: "image/webp",
      form_factor: "narrow",
      label:
        "Matdagboken: dagens måltider och ungefär hur mycket kcal det blev",
    },
    {
      src: "/screenshots/vecka.webp",
      sizes: "1170x2532",
      type: "image/webp",
      form_factor: "narrow",
      label: "Veckomenyn: välj recept till de dagar du handlar för",
    },
    {
      src: "/screenshots/inkopslista.webp",
      sizes: "1170x2532",
      type: "image/webp",
      form_factor: "narrow",
      label: "Inköpslistan: en rad per vara, att bocka av i affären",
    },
    {
      src: "/screenshots/recept.webp",
      sizes: "1170x2532",
      type: "image/webp",
      form_factor: "narrow",
      label: "Recept med ungefärliga näringsvärden per portion",
    },
  ],
  // Visas när man håller fingret på app-ikonen (Android). Matdagboken saknas,
  // eftersom appen redan startar där.
  shortcuts: [
    {
      name: "Logga mat",
      description: "Lägg till något i dagens matdagbok",
      // Utan ?datum=&maltid= väljer sidan idag och en måltid efter klockan.
      url: ROUTES.diaryAdd,
      icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
    },
    {
      name: "Inköpslista",
      description: "Det du behöver handla till veckomenyn",
      url: ROUTES.shoppingList,
      icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
    },
    {
      name: "Veckomeny",
      description: "Dina recept för dagarna du handlar för",
      url: ROUTES.week,
      icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
    },
  ],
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
