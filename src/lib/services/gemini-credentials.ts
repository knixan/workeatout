import "server-only";
import { GoogleGenAI } from "@google/genai";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import {
  decryptSecret,
  encryptSecret,
  lastFour,
  needsReencryption,
  parseEncryptionKey,
  type EncryptionKey,
} from "@/lib/rules/secret-encryption";

// Medlemmens egen Gemini API-nyckel (#61). Nyckeln krypteras innan den sparas,
// dekrypteras bara här på servern, skickas aldrig till klienten och loggas
// aldrig. Admin ser den inte. Raderas med kontot (Cascade).

/** Hur länge kontrollen av en ny nyckel får ta. */
const KEY_CHECK_TIMEOUT_MS = 15_000;

const currentKey: EncryptionKey = {
  key: parseEncryptionKey(env.GEMINI_ENCRYPTION_KEY),
  version: env.GEMINI_ENCRYPTION_KEY_VERSION,
};

/** Nuvarande nyckel och, under en rotation, den föregående. */
const allKeys: EncryptionKey[] =
  env.GEMINI_PREVIOUS_ENCRYPTION_KEY &&
  env.GEMINI_PREVIOUS_ENCRYPTION_KEY_VERSION
    ? [
        currentKey,
        {
          key: parseEncryptionKey(env.GEMINI_PREVIOUS_ENCRYPTION_KEY),
          version: env.GEMINI_PREVIOUS_ENCRYPTION_KEY_VERSION,
        },
      ]
    : [currentKey];

export type GeminiKeyStatus = {
  /** De fyra sista tecknen, eller null om ingen nyckel är sparad. */
  lastFour: string | null;
  validatedAt: Date | null;
};

export async function getGeminiKeyStatus(
  userId: string,
): Promise<GeminiKeyStatus> {
  const credential = await prisma.geminiCredential.findUnique({
    where: { userId },
    select: { lastFour: true, validatedAt: true },
  });
  return {
    lastFour: credential?.lastFour ?? null,
    validatedAt: credential?.validatedAt ?? null,
  };
}

/**
 * Kontrollerar nyckeln mot Gemini (ett billigt anrop som listar modeller).
 * Kastar om Google inte godtar den – anroparen översätter felet.
 */
async function checkKeyWorks(apiKey: string): Promise<void> {
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: KEY_CHECK_TIMEOUT_MS },
  });
  const models = await client.models.list({ config: { pageSize: 1 } });
  for await (const model of models) {
    void model;
    break;
  }
}

/** Kontrollerar och sparar (eller byter) användarens nyckel, krypterad. */
export async function saveGeminiKey(
  userId: string,
  apiKey: string,
): Promise<void> {
  await checkKeyWorks(apiKey);
  const data = {
    ...encryptSecret(apiKey, userId, currentKey),
    lastFour: lastFour(apiKey),
    validatedAt: new Date(),
  };
  await prisma.geminiCredential.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
}

export async function deleteGeminiKey(userId: string): Promise<void> {
  await prisma.geminiCredential.deleteMany({ where: { userId } });
}

/**
 * Användarens nyckel i klartext, eller null om ingen är sparad. Bara för
 * anrop till Gemini i src/lib/services/ – skicka den aldrig vidare.
 */
export async function getGeminiApiKey(userId: string): Promise<string | null> {
  const credential = await prisma.geminiCredential.findUnique({
    where: { userId },
    select: { ciphertext: true, iv: true, authTag: true, keyVersion: true },
  });
  if (!credential) {
    return null;
  }
  const apiKey = decryptSecret(credential, userId, allKeys);

  // Rotation: krypteras om med den nya nyckeln. Villkoret på keyVersion gör
  // att två samtidiga anrop inte skriver över varandra. Ett fel här ska inte
  // stoppa analysen.
  if (needsReencryption(credential.keyVersion, currentKey)) {
    try {
      await prisma.geminiCredential.updateMany({
        where: { userId, keyVersion: credential.keyVersion },
        data: encryptSecret(apiKey, userId, currentKey),
      });
    } catch {
      console.error("Gemini-nyckeln kunde inte krypteras om");
    }
  }
  return apiKey;
}
