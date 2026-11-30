// Regler för receptbilder från UploadThing. Rena funktioner – används både
// på servern (registreringen) och i klienten (uppladdningsknappen).
import {
  RECIPE_IMAGE_HINT,
  RECIPE_IMAGE_MAX_BYTES,
  RECIPE_IMAGE_TYPES,
} from "@/lib/schemas/upload";

/**
 * Är det en riktig UploadThing-adress för just den här nyckeln?
 * `https://<app-id>.ufs.sh/f/<key>` – samma mönster som `images.remotePatterns`
 * i next.config.ts, så att next/image alltid kan visa bilden.
 */
export function isUploadThingFileUrl(url: string, key: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  return (
    parsed.protocol === "https:" &&
    parsed.port === "" &&
    parsed.username === "" &&
    parsed.password === "" &&
    /^[a-z0-9]+\.ufs\.sh$/.test(parsed.hostname) &&
    parsed.pathname === `/f/${key}` &&
    parsed.search === "" &&
    parsed.hash === ""
  );
}

/**
 * Ska next/image hoppa över Vercels bildoptimering? Ja för UploadThing-bilder:
 * de ligger redan på UploadThings CDN, och Vercels gratiskvot räknar varje
 * bild en gång per bredd. När kvoten är slut svarar Vercel 402 och bilden
 * blir trasig. Bilderna i public/ optimeras som vanligt.
 */
export function skipImageOptimization(src: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(src);
  } catch {
    // Relativ sökväg (/maltider/…) – en bild i public/.
    return false;
  }
  return (
    parsed.protocol === "https:" && /^[a-z0-9]+\.ufs\.sh$/.test(parsed.hostname)
  );
}

/**
 * Kontroll i klienten innan filen skickas, så att admin får ett begripligt
 * fel direkt. Servern (FileRoutern) kontrollerar samma sak igen.
 * Ger ett felmeddelande, eller null om filen går att ladda upp.
 */
export function checkRecipeImageFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!(RECIPE_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return `Fel filtyp – välj en bild (${RECIPE_IMAGE_HINT})`;
  }
  if (file.size > RECIPE_IMAGE_MAX_BYTES) {
    return `Bilden är för stor (${RECIPE_IMAGE_HINT})`;
  }
  if (file.size === 0) {
    return "Filen är tom";
  }
  return null;
}

/**
 * UploadThings felkoder på svenska. Deras egna texter är på engelska och kan
 * innehålla tekniska detaljer – de visas aldrig.
 */
export function uploadErrorMessage(code: string): string {
  switch (code) {
    case "FORBIDDEN":
      return "Bara admin kan ladda upp bilder";
    case "TOO_LARGE":
      return `Bilden är för stor (${RECIPE_IMAGE_HINT})`;
    case "BAD_REQUEST":
    case "TOO_SMALL":
    case "TOO_MANY_FILES":
      return `Bilden gick inte att ladda upp (${RECIPE_IMAGE_HINT})`;
    default:
      return "Bilden gick inte att ladda upp. Försök igen.";
  }
}
