import { describe, expect, it } from "vitest";

import { geminiErrorKind, geminiErrorLogText } from "@/lib/rules/gemini-errors";

function apiFel(status: number, message = "fel") {
  const error = new Error(message) as Error & { status: number };
  error.name = "ApiError";
  error.status = status;
  return error;
}

function namngivetFel(name: string) {
  const error = new Error("fel");
  error.name = name;
  return error;
}

describe("geminiErrorKind", () => {
  it("känner igen en ogiltig nyckel", () => {
    expect(geminiErrorKind(apiFel(401))).toBe("invalidKey");
    expect(geminiErrorKind(apiFel(403))).toBe("invalidKey");
    expect(
      geminiErrorKind(apiFel(400, "API key not valid. Please pass a valid")),
    ).toBe("invalidKey");
  });

  it("ett annat 400-fel är inte en ogiltig nyckel", () => {
    expect(geminiErrorKind(apiFel(400, "Invalid argument"))).toBeNull();
  });

  it("känner igen slut på kvot", () => {
    expect(geminiErrorKind(apiFel(429))).toBe("quota");
  });

  it("känner igen överbelastning", () => {
    expect(geminiErrorKind(apiFel(503))).toBe("overloaded");
    expect(geminiErrorKind(apiFel(500))).toBe("overloaded");
  });

  it("känner igen tidsgräns", () => {
    expect(geminiErrorKind(apiFel(504))).toBe("timeout");
    expect(geminiErrorKind(namngivetFel("AbortError"))).toBe("timeout");
    expect(geminiErrorKind(namngivetFel("TimeoutError"))).toBe("timeout");
  });

  it("okända fel ger null", () => {
    expect(geminiErrorKind(new Error("något"))).toBeNull();
    expect(geminiErrorKind("text")).toBeNull();
  });
});

describe("geminiErrorLogText", () => {
  it("loggar bara namn och status, aldrig meddelandet", () => {
    const text = geminiErrorLogText(apiFel(429, "hemlig text från svaret"));
    expect(text).toBe("ApiError 429");
    expect(text).not.toContain("hemlig");
  });
});
