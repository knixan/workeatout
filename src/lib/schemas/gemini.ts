// Foto i matdagboken med medlemmens egen Gemini-nyckel (#61): validering,
// samtycke, gränser och fel. Samma scheman i formulären och på servern.
import { z } from "zod";

import { FOOD_PHOTO_DESCRIPTION_MAX } from "@/lib/rules/food-photo";
import type { GeminiErrorKind } from "@/lib/rules/gemini-errors";

export { FOOD_PHOTO_DESCRIPTION_MAX };

/** Var man skapar en nyckel. */
export const GEMINI_KEY_URL = "https://aistudio.google.com/apikey";

// ─── Nyckeln ─────────────────────────────────────────────────────────────────

export const geminiKeySchema = z.object({
  apiKey: z
    .string("Klistra in din API-nyckel")
    .trim()
    .min(20, "Nyckeln verkar vara för kort. Kopiera hela nyckeln.")
    .max(200, "Nyckeln verkar vara för lång. Kopiera bara nyckeln.")
    // Bara synliga ASCII-tecken, utan mellanslag. Googles nycklar finns i
    // flera format (AIza…, AQ.…), så formatet gissas inte – Google
    // kontrollerar nyckeln när den sparas.
    .regex(
      /^[\x21-\x7E]+$/,
      "Nyckeln får inte innehålla mellanslag eller specialtecken som å, ä och ö. Kopiera den igen.",
    ),
});

/** Ta bort nyckeln. Servern raderar den – klienten frågar först. */
export const deleteGeminiKeySchema = z.object({
  confirm: z.literal(true, "Bekräfta att nyckeln ska tas bort"),
});

// ─── Samtycke ────────────────────────────────────────────────────────────────

/**
 * Versionen av samtyckestexten för foto. Höj den när texten ändras i sak –
 * då frågar appen igen. Sparas på FoodDiary (aiConsentVersion).
 */
export const FOOD_PHOTO_CONSENT_VERSION = 1;

/** Det användaren samtycker till, i en egen ruta. */
export const FOOD_PHOTO_CONSENT_TEXT =
  "Jag samtycker till att bilden och beskrivningen skickas till Google (Gemini API) med min egen API-nyckel, så att AI kan uppskatta ungefär hur mycket kcal det är. Googles villkor för min nyckel gäller: på Googles gratisnivå kan Google använda det jag skickar för att förbättra sina tjänster. Workeatout sparar inte bilden. Jag kan ta tillbaka samtycket på Mitt konto.";

export const giveFoodPhotoConsentSchema = z.object({
  consent: z.literal(true, "Kryssa i rutan för att använda foto"),
  version: z.literal(
    FOOD_PHOTO_CONSENT_VERSION,
    "Texten har ändrats. Ladda om sidan och läs den igen.",
  ),
});

// ─── Bilden ──────────────────────────────────────────────────────────────────

/**
 * Största bild servern tar emot. Klienten förminskar bilden först. Server
 * actions tar emot högst 1 MB (Next), så det här lämnar plats för resten.
 */
export const FOOD_PHOTO_MAX_BYTES = 900 * 1024;
/** Längsta sidan efter förminskningen i klienten. */
export const FOOD_PHOTO_MAX_SIDE = 1280;

/** Beskrivningen. Bilden kontrolleras för sig (typ och storlek). */
export const foodPhotoDescriptionSchema = z
  .string("Skriv vad det är för mat")
  .trim()
  .min(2, "Skriv vad det är för mat, t.ex. lax med potatis")
  .max(
    FOOD_PHOTO_DESCRIPTION_MAX,
    `Högst ${FOOD_PHOTO_DESCRIPTION_MAX} tecken`,
  );

// ─── Fel ─────────────────────────────────────────────────────────────────────

/** Fel som användaren kan åtgärda. */
export const GEMINI_ERRORS: Record<
  GeminiErrorKind | "keyMissing" | "noConsent" | "badImage" | "unreadable",
  string
> = {
  keyMissing: "Lägg till din Gemini API-nyckel på Mitt konto först.",
  noConsent: "Godkänn att bilden skickas till Google innan du använder foto.",
  invalidKey:
    "Gemini godtar inte nyckeln. Kontrollera den, eller skapa en ny i Google AI Studio.",
  quota: "Din Gemini-kvot är slut för stunden. Försök igen senare.",
  overloaded: "Gemini är överbelastat just nu. Försök igen om en stund.",
  timeout: "Gemini svarade inte i tid. Försök igen om en stund.",
  badImage: "Välj en bild i JPEG, PNG eller WebP som är mindre än 900 kB.",
  unreadable:
    "AI kunde inte tolka bilden. Försök med en tydligare bild, eller skriv in maten själv.",
};
