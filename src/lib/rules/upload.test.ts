import { describe, expect, it } from "vitest";

import {
  checkRecipeImageFile,
  isUploadThingFileUrl,
  skipImageOptimization,
  uploadErrorMessage,
} from "@/lib/rules/upload";
import {
  RECIPE_IMAGE_MAX_BYTES,
  discardUploadSchema,
  uploadKeySchema,
} from "@/lib/schemas/upload";

const KEY = "Hn3kVb9XqL2pZy7RtA1cW8sFgD4mJ6uE0oKiNxYvBlQhPa5T";

describe("isUploadThingFileUrl", () => {
  it("godkänner UploadThings adress för nyckeln", () => {
    expect(isUploadThingFileUrl(`https://abc123xyz.ufs.sh/f/${KEY}`, KEY)).toBe(
      true,
    );
  });

  it("stoppar en adress till en annan fil", () => {
    expect(
      isUploadThingFileUrl(`https://abc123xyz.ufs.sh/f/annan-fil`, KEY),
    ).toBe(false);
  });

  it("stoppar andra värdar, även de som liknar ufs.sh", () => {
    for (const host of [
      "ufs.sh",
      "evil.com",
      "abc.ufs.sh.evil.com",
      "abc.evilufs.sh",
      "a.b.ufs.sh",
      "utfs.io",
    ]) {
      expect(isUploadThingFileUrl(`https://${host}/f/${KEY}`, KEY), host).toBe(
        false,
      );
    }
  });

  it("stoppar http, port, inloggning, query och fragment", () => {
    for (const url of [
      `http://abc.ufs.sh/f/${KEY}`,
      `https://abc.ufs.sh:8443/f/${KEY}`,
      `https://user:pw@abc.ufs.sh/f/${KEY}`,
      `https://abc.ufs.sh/f/${KEY}?x=1`,
      `https://abc.ufs.sh/f/${KEY}#x`,
      `javascript:alert(1)`,
      "inte en url",
    ]) {
      expect(isUploadThingFileUrl(url, KEY), url).toBe(false);
    }
  });
});

describe("skipImageOptimization", () => {
  it("hoppar över optimeringen för UploadThing-bilder", () => {
    expect(skipImageOptimization(`https://p34p6uvph5.ufs.sh/f/${KEY}`)).toBe(
      true,
    );
  });

  it("optimerar bilderna i public/", () => {
    expect(skipImageOptimization("/maltider/frukost.webp")).toBe(false);
  });

  it("optimerar andra värdar och http", () => {
    for (const url of [
      `https://ufs.sh/f/${KEY}`,
      `https://abc.ufs.sh.evil.com/f/${KEY}`,
      `http://abc.ufs.sh/f/${KEY}`,
    ]) {
      expect(skipImageOptimization(url), url).toBe(false);
    }
  });
});

describe("checkRecipeImageFile", () => {
  it("godkänner JPG, PNG och WebP upp till 4 MB", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(checkRecipeImageFile({ type, size: RECIPE_IMAGE_MAX_BYTES })).toBe(
        null,
      );
    }
  });

  it("stoppar SVG, GIF och andra filer", () => {
    for (const type of ["image/svg+xml", "image/gif", "application/pdf", ""]) {
      expect(checkRecipeImageFile({ type, size: 1000 })).toMatch(/Fel filtyp/);
    }
  });

  it("stoppar för stora och tomma filer", () => {
    expect(
      checkRecipeImageFile({
        type: "image/png",
        size: RECIPE_IMAGE_MAX_BYTES + 1,
      }),
    ).toMatch(/för stor/);
    expect(checkRecipeImageFile({ type: "image/png", size: 0 })).toBe(
      "Filen är tom",
    );
  });
});

describe("uploadErrorMessage", () => {
  it("visar svenska texter, aldrig UploadThings egna", () => {
    expect(uploadErrorMessage("FORBIDDEN")).toBe(
      "Bara admin kan ladda upp bilder",
    );
    expect(uploadErrorMessage("TOO_LARGE")).toMatch(/för stor/);
    expect(uploadErrorMessage("INTERNAL_SERVER_ERROR")).toBe(
      "Bilden gick inte att ladda upp. Försök igen.",
    );
  });
});

describe("scheman för receptbilder", () => {
  it("godkänner UploadThings nyckel", () => {
    expect(uploadKeySchema.safeParse(KEY).success).toBe(true);
    expect(discardUploadSchema.safeParse({ key: KEY }).success).toBe(true);
  });

  it("stoppar nycklar som inte kan vara UploadThings", () => {
    for (const key of [
      "",
      "../annan",
      "a/b",
      "https://abc.ufs.sh/f/x",
      "x".repeat(201),
    ]) {
      expect(uploadKeySchema.safeParse(key).success, key).toBe(false);
    }
  });

  it("kräver en nyckel för att släppa en bild", () => {
    expect(discardUploadSchema.safeParse({}).success).toBe(false);
  });
});
