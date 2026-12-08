import "server-only";
import { GoogleGenAI } from "@google/genai";

import { env } from "@/lib/env";
import {
  buildFoodPhotoPrompt,
  FOOD_PHOTO_RESPONSE_JSON_SCHEMA,
  parseFoodPhotoResponse,
  type FoodPhotoEstimate,
  type FoodPhotoMimeType,
} from "@/lib/rules/food-photo";
import {
  geminiErrorKind,
  geminiErrorLogText,
  type GeminiErrorKind,
} from "@/lib/rules/gemini-errors";
import { getGeminiApiKey } from "@/lib/services/gemini-credentials";
import { hasFoodPhotoConsent } from "@/lib/services/food-log";

// Foto i matdagboken (#61): bilden och beskrivningen skickas till Gemini med
// användarens egen nyckel. Bilden finns bara i minnet under anropet – den
// sparas inte, och varken bilden, beskrivningen eller svaret loggas.

/** Hur länge analysen får ta innan appen ger upp. */
const ANALYSIS_TIMEOUT_MS = 60_000;

export type FoodPhotoResult =
  | { ok: true; estimate: FoodPhotoEstimate }
  | {
      ok: false;
      error: GeminiErrorKind | "keyMissing" | "noConsent" | "unreadable";
    };

export async function estimateFoodFromPhoto(
  userId: string,
  input: { description: string; image: Buffer; mimeType: FoodPhotoMimeType },
): Promise<FoodPhotoResult> {
  // Samtycket först: utan det skickas ingenting till Google.
  if (!(await hasFoodPhotoConsent(userId))) {
    return { ok: false, error: "noConsent" };
  }
  const apiKey = await getGeminiApiKey(userId);
  if (!apiKey) {
    return { ok: false, error: "keyMissing" };
  }

  const client = new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: ANALYSIS_TIMEOUT_MS },
  });

  let text: string | undefined;
  try {
    const response = await client.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: input.mimeType,
                data: input.image.toString("base64"),
              },
            },
            { text: buildFoodPhotoPrompt(input.description) },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: FOOD_PHOTO_RESPONSE_JSON_SCHEMA,
        temperature: 0.2,
      },
    });
    text = response.text;
  } catch (error) {
    const kind = geminiErrorKind(error);
    // Bara feltyp och status – aldrig meddelandet, som kan innehålla svaret.
    console.error(`Foto-analysen misslyckades: ${geminiErrorLogText(error)}`);
    if (kind) {
      return { ok: false, error: kind };
    }
    throw error;
  }

  const estimate = parseFoodPhotoResponse(text);
  return estimate ? { ok: true, estimate } : { ok: false, error: "unreadable" };
}
