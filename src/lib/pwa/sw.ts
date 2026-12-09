/// <reference lib="webworker" />
// Appens service worker (#35). Byggs av Serwist via src/app/serwist/[path]/route.ts
// och serveras på /serwist/sw.js.
//
// Bara statiska filer cachas: appens JS och CSS, typsnitt och bilder. Sidor och
// RSC-data (veckomenyn, inköpslistan, dagboken) går alltid mot nätet, så att
// ingen användares data blir kvar i webbläsarens cache efter utloggning.
// Utan nät visas /offline i stället för webbläsarens felsida.

import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import {
  CacheFirst,
  ExpirationPlugin,
  NetworkOnly,
  Serwist,
  StaleWhileRevalidate,
} from "serwist";

import { ROUTES } from "@/lib/routes";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    // Listan över filer att precacha, som Serwist fyller i när den bygger.
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const sameOrigin = (url: URL) => url.origin === self.location.origin;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: {
    cleanupOutdatedCaches: true,
    plugins: [
      {
        // Precachen hämtas utan inloggningskaka. Annars sparas /offline med den
        // inloggade navbaren, och användarens namn ligger kvar i cachen.
        requestWillFetch: async ({ request }) =>
          new Request(request, { credentials: "omit" }),
      },
    ],
  },
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      // Next:s byggfiler har ett hash i namnet och ändras aldrig.
      matcher: ({ url }) =>
        sameOrigin(url) && url.pathname.startsWith("/_next/static/"),
      handler: new CacheFirst({
        cacheName: "next-static",
        plugins: [
          new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 30 * 86400 }),
        ],
      }),
    },
    {
      // Receptbilder (via /_next/image) och bilderna i public/. Gemensamt
      // innehåll, ingen användardata.
      matcher: ({ url, request }) =>
        sameOrigin(url) && request.destination === "image",
      handler: new StaleWhileRevalidate({
        cacheName: "images",
        plugins: [
          new ExpirationPlugin({ maxEntries: 64, maxAgeSeconds: 30 * 86400 }),
        ],
      }),
    },
    {
      // Sidor hämtas alltid från nätet och sparas aldrig. Utan nät tar
      // fallbacks nedan över och visar offlinesidan.
      matcher: ({ request }) => request.mode === "navigate",
      handler: new NetworkOnly(),
    },
  ],
  fallbacks: {
    entries: [
      {
        url: ROUTES.offline,
        matcher: ({ request }) => request.destination === "document",
      },
    ],
  },
});

serwist.addEventListeners();
