// Kryptering av hemligheter som användaren ger oss, t.ex. en egen Gemini
// API-nyckel (#61). Ren regel: nycklarna skickas in som argument, så att den
// går att testa utan env. Servicen läser nycklarna från env
// (src/lib/services/gemini-credentials.ts).
//
// AES-256-GCM: krypterar och upptäcker ändringar (authTag). Användarens id
// används som AAD ("extra data" som måste vara samma vid dekryptering), så en
// krypterad nyckel som kopieras till en annan användares rad går inte att läsa.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export type EncryptedSecret = {
  ciphertext: string;
  iv: string;
  authTag: string;
  keyVersion: number;
};

/** En krypteringsnyckel (32 byte) och dess version. */
export type EncryptionKey = { key: Buffer; version: number };

const ALGORITHM = "aes-256-gcm";
/** 12 byte är den rekommenderade IV-längden för GCM. */
const IV_BYTES = 12;

/**
 * Om värdet går att använda som krypteringsnyckel: base64 som blir exakt
 * 32 byte, och inte bara nollor (platshållaren som stod i .env.example och
 * som alla kan läsa på GitHub).
 */
export function isValidEncryptionKey(value: string): boolean {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) {
    return false;
  }
  const key = Buffer.from(value, "base64");
  return key.length === 32 && key.some((byte) => byte !== 0);
}

/** Base64-strängen från env → nyckeln. En ogiltig nyckel ger ett fel. */
export function parseEncryptionKey(value: string): Buffer {
  if (!isValidEncryptionKey(value)) {
    throw new Error(
      "Krypteringsnyckeln måste vara base64 av 32 slumpade byte.",
    );
  }
  return Buffer.from(value, "base64");
}

export function encryptSecret(
  secret: string,
  ownerId: string,
  current: EncryptionKey,
): EncryptedSecret {
  // Ny slumpad IV varje gång – samma IV två gånger med samma nyckel bryter GCM.
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, current.key, iv);
  cipher.setAAD(Buffer.from(ownerId, "utf8"));
  const ciphertext = Buffer.concat([
    cipher.update(secret, "utf8"),
    cipher.final(),
  ]);
  return {
    ciphertext: ciphertext.toString("base64"),
    iv: iv.toString("base64"),
    authTag: cipher.getAuthTag().toString("base64"),
    keyVersion: current.version,
  };
}

/**
 * Dekrypterar med den nyckel i `keys` som har rätt version. Kastar om ingen
 * nyckel har versionen, eller om något ändrats (fel ägare, fel nyckel,
 * manipulerad text).
 */
export function decryptSecret(
  encrypted: EncryptedSecret,
  ownerId: string,
  keys: readonly EncryptionKey[],
): string {
  const match = keys.find((key) => key.version === encrypted.keyVersion);
  if (!match) {
    throw new Error("Krypteringsnyckeln för den här versionen saknas.");
  }
  const decipher = createDecipheriv(
    ALGORITHM,
    match.key,
    Buffer.from(encrypted.iv, "base64"),
  );
  decipher.setAAD(Buffer.from(ownerId, "utf8"));
  decipher.setAuthTag(Buffer.from(encrypted.authTag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

/** Sant när hemligheten bör krypteras om med den nuvarande nyckeln (rotation). */
export function needsReencryption(
  keyVersion: number,
  current: EncryptionKey,
): boolean {
  return keyVersion !== current.version;
}

/** De fyra sista tecknen, så att användaren känner igen sin nyckel. */
export function lastFour(secret: string): string {
  return secret.slice(-4);
}
