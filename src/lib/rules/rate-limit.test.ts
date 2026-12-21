import { describe, expect, it } from "vitest";

import {
  RATE_LIMITS,
  clientIp,
  rateLimitKey,
  tooManyAttemptsMessage,
} from "@/lib/rules/rate-limit";

describe("clientIp", () => {
  it("ger IPv4 som den är", () => {
    expect(clientIp("203.0.113.7")).toBe("203.0.113.7");
    expect(clientIp(" 203.0.113.7 ")).toBe("203.0.113.7");
  });

  it("räknar IPv6 per /64-nät, oavsett hur adressen skrivs", () => {
    const a = clientIp("2001:db8:abcd:12::1");
    expect(a).toBe("2001:db8:abcd:12::/64");
    expect(clientIp("2001:0DB8:ABCD:0012:ffff:0:0:99")).toBe(a);
    expect(clientIp("2001:db8:abcd:13::1")).not.toBe(a);
  });

  it("gör om IPv4 inbäddad i IPv6 till vanlig IPv4", () => {
    expect(clientIp("::ffff:203.0.113.7")).toBe("203.0.113.7");
  });

  it("litar inte på flera adresser – den vänstra kan vara påhittad", () => {
    expect(clientIp("1.2.3.4, 203.0.113.7")).toBeNull();
  });

  it("ger null när headern saknas eller inte är en IP", () => {
    expect(clientIp(null)).toBeNull();
    expect(clientIp("")).toBeNull();
    expect(clientIp("inte-en-ip")).toBeNull();
    expect(clientIp("999.1.1.1")).toBeNull();
  });
});

describe("rateLimitKey", () => {
  const secret = "en-hemlighet-som-ar-minst-32-tecken-lang";

  it("innehåller aldrig e-posten eller IP:n i klartext", () => {
    const key = rateLimitKey("sign-in", "email", "anna@exempel.se", secret);
    expect(key).toMatch(/^sign-in:email:[\w-]{32}$/);
    expect(key).not.toContain("anna");
    expect(rateLimitKey("sign-in", "ip", "203.0.113.7", secret)).not.toContain(
      "203",
    );
  });

  it("ger samma nyckel för samma värde och olika för olika formulär", () => {
    const a = rateLimitKey("sign-in", "email", "anna@exempel.se", secret);
    expect(rateLimitKey("sign-in", "email", "anna@exempel.se", secret)).toBe(a);
    expect(
      rateLimitKey("sign-up", "email", "anna@exempel.se", secret),
    ).not.toBe(a);
  });

  it("ger en gemensam nyckel när IP saknas", () => {
    expect(rateLimitKey("sign-in", "ip", null, secret)).toBe(
      rateLimitKey("sign-in", "ip", null, secret),
    );
  });
});

describe("tooManyAttemptsMessage", () => {
  it("avrundar uppåt till hela minuter", () => {
    expect(tooManyAttemptsMessage(61)).toBe(
      "För många försök. Vänta 2 minuter och försök igen.",
    );
  });

  it("säger alltid minst en minut", () => {
    expect(tooManyAttemptsMessage(0)).toBe(
      "För många försök. Vänta en minut och försök igen.",
    );
    expect(tooManyAttemptsMessage(59)).toContain("en minut");
  });
});

describe("RATE_LIMITS", () => {
  it("begränsar alla formulär som skickar mejl per e-postadress", () => {
    for (const action of [
      "sign-up",
      "forgot-password",
      "resend-verification",
    ] as const) {
      expect(RATE_LIMITS[action].email?.max).toBeLessThanOrEqual(3);
    }
  });

  it("begränsar starten av inloggning med Google och Facebook per IP", () => {
    expect(RATE_LIMITS["social-sign-in"].ip.max).toBeGreaterThan(0);
    expect(RATE_LIMITS["social-sign-in"].ip.max).toBeLessThanOrEqual(20);
  });
});

describe("RATE_LIMITS – mitt konto", () => {
  it("begränsar försök med lösenordet per konto, inte bara per IP", () => {
    for (const action of ["change-password", "delete-account"] as const) {
      expect(RATE_LIMITS[action].email?.max).toBeLessThanOrEqual(5);
      expect(RATE_LIMITS[action].ip.max).toBeGreaterThan(0);
    }
  });
});
