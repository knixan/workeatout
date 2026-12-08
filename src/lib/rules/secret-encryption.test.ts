import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";

import {
  decryptSecret,
  isValidEncryptionKey,
  encryptSecret,
  lastFour,
  needsReencryption,
  parseEncryptionKey,
  type EncryptionKey,
} from "@/lib/rules/secret-encryption";

const nuvarande: EncryptionKey = { key: randomBytes(32), version: 2 };
const gammal: EncryptionKey = { key: randomBytes(32), version: 1 };
const nyckel = "AIzaSyTestnyckel-for-workeatout-1234";

describe("encryptSecret och decryptSecret", () => {
  it("ger tillbaka samma nyckel för samma användare", () => {
    const krypterad = encryptSecret(nyckel, "anna", nuvarande);
    expect(krypterad.keyVersion).toBe(2);
    expect(krypterad.ciphertext).not.toContain("Testnyckel");
    expect(decryptSecret(krypterad, "anna", [nuvarande])).toBe(nyckel);
  });

  it("ger olika krypterad text varje gång (ny IV)", () => {
    const a = encryptSecret(nyckel, "anna", nuvarande);
    const b = encryptSecret(nyckel, "anna", nuvarande);
    expect(a.iv).not.toBe(b.iv);
    expect(a.ciphertext).not.toBe(b.ciphertext);
  });

  it("går inte att läsa som en annan användare", () => {
    const krypterad = encryptSecret(nyckel, "anna", nuvarande);
    expect(() => decryptSecret(krypterad, "bertil", [nuvarande])).toThrow();
  });

  it("går inte att läsa med fel krypteringsnyckel", () => {
    const krypterad = encryptSecret(nyckel, "anna", nuvarande);
    const fel: EncryptionKey = { key: randomBytes(32), version: 2 };
    expect(() => decryptSecret(krypterad, "anna", [fel])).toThrow();
  });

  it("upptäcker en ändrad text", () => {
    const krypterad = encryptSecret(nyckel, "anna", nuvarande);
    const bytes = Buffer.from(krypterad.ciphertext, "base64");
    bytes[0] ^= 1;
    const ändrad = { ...krypterad, ciphertext: bytes.toString("base64") };
    expect(() => decryptSecret(ändrad, "anna", [nuvarande])).toThrow();
  });

  it("läser en nyckel krypterad med föregående version under en rotation", () => {
    const krypterad = encryptSecret(nyckel, "anna", gammal);
    expect(decryptSecret(krypterad, "anna", [nuvarande, gammal])).toBe(nyckel);
    expect(needsReencryption(krypterad.keyVersion, nuvarande)).toBe(true);
  });

  it("kastar när versionens nyckel saknas", () => {
    const krypterad = encryptSecret(nyckel, "anna", gammal);
    expect(() => decryptSecret(krypterad, "anna", [nuvarande])).toThrow(
      "saknas",
    );
  });
});

describe("parseEncryptionKey", () => {
  it("godtar base64 av 32 byte", () => {
    expect(parseEncryptionKey(randomBytes(32).toString("base64"))).toHaveLength(
      32,
    );
  });

  it("avvisar fel längd", () => {
    expect(() =>
      parseEncryptionKey(randomBytes(31).toString("base64")),
    ).toThrow();
  });
});

describe("lastFour", () => {
  it("ger de fyra sista tecknen", () => {
    expect(lastFour(nyckel)).toBe("1234");
  });
});

describe("isValidEncryptionKey", () => {
  it("godtar base64 av 32 slumpade byte", () => {
    expect(isValidEncryptionKey(randomBytes(32).toString("base64"))).toBe(true);
  });

  it("avvisar en nyckel med bara nollor (platshållaren som alla känner till)", () => {
    expect(isValidEncryptionKey(Buffer.alloc(32).toString("base64"))).toBe(
      false,
    );
  });

  it("avvisar fel längd, tomt och sådant som inte är base64", () => {
    expect(isValidEncryptionKey(randomBytes(31).toString("base64"))).toBe(
      false,
    );
    expect(isValidEncryptionKey("")).toBe(false);
    expect(isValidEncryptionKey("inte en nyckel!")).toBe(false);
  });
});
