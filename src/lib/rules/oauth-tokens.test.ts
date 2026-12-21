import { describe, expect, it } from "vitest";

import { withoutOAuthTokens } from "@/lib/rules/oauth-tokens";

describe("withoutOAuthTokens", () => {
  it("tömmer Googles tokens men behåller kopplingen till kontot", () => {
    const rad = withoutOAuthTokens({
      providerId: "google",
      accountId: "1234",
      userId: "u1",
      accessToken: "ya29.hemlig",
      refreshToken: "1//hemlig",
      idToken: "eyJ.hemlig",
      accessTokenExpiresAt: new Date(),
      scope: "openid,email,profile",
    });
    expect(rad).toEqual({
      providerId: "google",
      accountId: "1234",
      userId: "u1",
      accessToken: null,
      refreshToken: null,
      idToken: null,
      accessTokenExpiresAt: null,
      scope: "openid,email,profile",
    });
  });

  it("lämnar lösenordsraden som den är", () => {
    const rad = { providerId: "credential", password: "hash" };
    expect(withoutOAuthTokens(rad)).toBe(rad);
  });

  it("en uppdatering får inga nya fält", () => {
    expect(withoutOAuthTokens({ password: "ny-hash" })).toEqual({
      password: "ny-hash",
    });
    expect(withoutOAuthTokens({ accessToken: "ny" })).toEqual({
      accessToken: null,
    });
  });
});
