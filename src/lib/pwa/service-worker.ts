// Registreringen av service workern (#35), som körs i ett eget skript i <head>
// (next/script, beforeInteractive i src/app/layout.tsx).
//
// Inte via Serwists SerwistProvider: den registrerar först när React har
// startat och sidan har laddat klart (window "load"). På startsidan, med alla
// bilder, hinner PWABuilders kontroll ge upp innan dess och rapporterar att
// service worker saknas. Det här skriptet registrerar direkt.

/** Där Serwist serverar service workern (src/app/serwist/[path]/route.ts). */
export const SERVICE_WORKER_URL = "/serwist/sw.js";

/**
 * Skriptet som registrerar service workern. updateViaCache "none": webbläsaren
 * hämtar alltid sw.js från servern, så att en ny version når telefonerna direkt.
 * Ett fel (t.ex. privat läge där service workers är avstängda) ska inte synas
 * för användaren: appen fungerar då som vanlig webbsida.
 */
export const SERVICE_WORKER_REGISTRATION = `if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register(${JSON.stringify(SERVICE_WORKER_URL)}, { scope: "/", updateViaCache: "none" })
    .catch(function () {});
}`;
