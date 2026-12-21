// Vilka av better-auths vägar som går att anropa över HTTP (/api/auth/*).
// Allt annat svarar 404. Appen anropar better-auth från server actions
// (`auth.api.*`), som inte går via HTTP och därför inte påverkas. Bara
// länkarna i våra mejl måste öppnas direkt i webbläsaren.
//
// En lista över det som är tillåtet (i stället för `disabledPaths` med det som
// är förbjudet): en better-auth-uppdatering (Dependabot) eller ett nytt plugin
// som lägger till endpoints öppnar ingenting förrän vägen läggs till här.
import type { BetterAuthPlugin } from "better-auth";

type PublicAuthRoute = { method: string; path: RegExp };

/** Vägarna efter /api/auth som får anropas över HTTP. */
export const PUBLIC_AUTH_ROUTES: PublicAuthRoute[] = [
  // Länken i bekräftelsemejlet (sendVerificationEmail).
  { method: "GET", path: /^\/verify-email$/ },
  // Länken i mejlet om nytt lösenord (sendResetPassword). Leder vidare till
  // /aterstall-losenord, där vår action resetPassword sätter lösenordet.
  { method: "GET", path: /^\/reset-password\/[^/]+$/ },
  // Google och Facebook skickar tillbaka användaren hit efter inloggningen
  // (#89). Själva starten (/sign-in/social) går via vår action. Apple svarar
  // med POST och behöver en egen rad när den läggs till.
  { method: "GET", path: /^\/callback\/(google|facebook)$/ },
];

/** Får anropet nå better-auth? `path` är sökvägen efter better-auths basePath. */
export function isPublicAuthRoute(method: string, path: string): boolean {
  return PUBLIC_AUTH_ROUTES.some(
    (route) => route.method === method && route.path.test(path),
  );
}

/** Sökvägen efter basePath, t.ex. "/api/auth/verify-email" → "/verify-email". */
export function authPathFromUrl(url: string, basePath: string): string | null {
  const { pathname } = new URL(url);
  const base = basePath.replace(/\/+$/, "");
  if (pathname !== base && !pathname.startsWith(`${base}/`)) return null;
  return pathname.slice(base.length) || "/";
}

/**
 * Plugin som stänger alla HTTP-vägar utom PUBLIC_AUTH_ROUTES. better-auth
 * kör `onRequest` bara för anrop via `auth.handler` (route handlern), inte
 * för `auth.api` – precis som `disabledPaths`.
 */
export function publicAuthRoutesOnly() {
  return {
    id: "public-auth-routes-only",
    onRequest: async (request, ctx) => {
      const path = authPathFromUrl(request.url, new URL(ctx.baseURL).pathname);
      if (path !== null && isPublicAuthRoute(request.method, path)) return;
      return { response: new Response("Not Found", { status: 404 }) };
    },
  } satisfies BetterAuthPlugin;
}
