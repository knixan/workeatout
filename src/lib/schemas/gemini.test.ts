import { describe, expect, it } from "vitest";

import {
  FOOD_PHOTO_CONSENT_VERSION,
  foodPhotoDescriptionSchema,
  geminiKeySchema,
  giveFoodPhotoConsentSchema,
} from "@/lib/schemas/gemini";

describe("geminiKeySchema", () => {
  it("godtar en nyckel och tar bort mellanslag runt den", () => {
    const parsed = geminiKeySchema.safeParse({
      apiKey: "  AIzaSyA1b2C3d4E5f6G7h8I9j0K_lmnop-qrs  ",
    });
    expect(parsed.success && parsed.data.apiKey).toBe(
      "AIzaSyA1b2C3d4E5f6G7h8I9j0K_lmnop-qrs",
    );
  });

  it("godtar Googles nyare format med punkt (AQ.…)", () => {
    expect(
      geminiKeySchema.safeParse({
        apiKey: "AQ.Ab1CdEfGhIjKlMnOpQrStUv-wXyZ_0123456789abcdefgh",
      }).success,
    ).toBe(true);
  });

  it("avvisar för kort, för lång och tecken som inte hör hemma i en nyckel", () => {
    expect(geminiKeySchema.safeParse({ apiKey: "kort" }).success).toBe(false);
    expect(geminiKeySchema.safeParse({ apiKey: "a".repeat(201) }).success).toBe(
      false,
    );
    expect(
      geminiKeySchema.safeParse({ apiKey: "AIzaSy nyckel med mellanslag" })
        .success,
    ).toBe(false);
  });
});

describe("giveFoodPhotoConsentSchema", () => {
  it("kräver ikryssad ruta och aktuell version", () => {
    expect(
      giveFoodPhotoConsentSchema.safeParse({
        consent: true,
        version: FOOD_PHOTO_CONSENT_VERSION,
      }).success,
    ).toBe(true);
    expect(
      giveFoodPhotoConsentSchema.safeParse({
        consent: false,
        version: FOOD_PHOTO_CONSENT_VERSION,
      }).success,
    ).toBe(false);
    expect(
      giveFoodPhotoConsentSchema.safeParse({
        consent: true,
        version: FOOD_PHOTO_CONSENT_VERSION - 1,
      }).success,
    ).toBe(false);
  });
});

describe("foodPhotoDescriptionSchema", () => {
  it("kräver en kort beskrivning", () => {
    expect(
      foodPhotoDescriptionSchema.safeParse("lax med potatis").success,
    ).toBe(true);
    expect(foodPhotoDescriptionSchema.safeParse(" ").success).toBe(false);
    expect(foodPhotoDescriptionSchema.safeParse("a".repeat(301)).success).toBe(
      false,
    );
  });
});
