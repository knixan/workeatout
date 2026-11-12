import { describe, expect, it } from "vitest";

import { errorDigest } from "@/lib/rules/error-digest";

describe("errorDigest", () => {
  it("ger felkoden från ett serverfel", () => {
    const error = Object.assign(
      new Error("Anslutningen till databasen bröts"),
      {
        digest: "2453627891",
      },
    );
    expect(errorDigest(error)).toBe("2453627891");
  });

  it("ger undefined för ett vanligt fel utan felkod", () => {
    expect(errorDigest(new Error("hemligt"))).toBeUndefined();
  });

  it("ger undefined när felkoden är tom eller inte en text", () => {
    expect(errorDigest({ digest: "" })).toBeUndefined();
    expect(errorDigest({ digest: 123 })).toBeUndefined();
  });

  it("klarar värden som inte är objekt", () => {
    expect(errorDigest("något gick fel")).toBeUndefined();
    expect(errorDigest(null)).toBeUndefined();
    expect(errorDigest(undefined)).toBeUndefined();
  });
});
