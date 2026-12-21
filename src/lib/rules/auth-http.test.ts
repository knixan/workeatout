import { describe, expect, it } from "vitest";

import { authPathFromUrl, isPublicAuthRoute } from "@/lib/rules/auth-http";

describe("isPublicAuthRoute", () => {
  it("släpper igenom länkarna i mejlen", () => {
    expect(isPublicAuthRoute("GET", "/verify-email")).toBe(true);
    expect(isPublicAuthRoute("GET", "/reset-password/abc123")).toBe(true);
  });

  it("släpper igenom Googles och Facebooks callback, bara med GET", () => {
    expect(isPublicAuthRoute("GET", "/callback/google")).toBe(true);
    expect(isPublicAuthRoute("GET", "/callback/facebook")).toBe(true);
    expect(isPublicAuthRoute("POST", "/callback/google")).toBe(false);
    expect(isPublicAuthRoute("GET", "/callback/apple")).toBe(false);
    expect(isPublicAuthRoute("GET", "/callback/github")).toBe(false);
    expect(isPublicAuthRoute("GET", "/callback/google/extra")).toBe(false);
  });

  it("inloggningen startar bara via vår action", () => {
    expect(isPublicAuthRoute("POST", "/sign-in/social")).toBe(false);
    expect(isPublicAuthRoute("POST", "/link-social")).toBe(false);
    expect(isPublicAuthRoute("POST", "/unlink-account")).toBe(false);
  });

  it("bara med GET", () => {
    expect(isPublicAuthRoute("POST", "/verify-email")).toBe(false);
    expect(isPublicAuthRoute("POST", "/reset-password/abc123")).toBe(false);
  });

  it("stänger det som bara ska gå via våra server actions", () => {
    for (const path of [
      "/sign-up/email",
      "/sign-in/email",
      "/update-user",
      "/delete-user",
      "/reset-password",
      "/get-session",
      "/admin/list-users",
      "/admin/list-user-sessions",
    ]) {
      expect(isPublicAuthRoute("GET", path)).toBe(false);
      expect(isPublicAuthRoute("POST", path)).toBe(false);
    }
  });

  it("en väg som bara liknar en tillåten stängs", () => {
    expect(isPublicAuthRoute("GET", "/verify-email/extra")).toBe(false);
    expect(isPublicAuthRoute("GET", "/reset-password/abc/extra")).toBe(false);
    expect(isPublicAuthRoute("GET", "/reset-password/")).toBe(false);
    expect(isPublicAuthRoute("GET", "/admin/verify-email")).toBe(false);
  });
});

describe("authPathFromUrl", () => {
  it("tar bort basePath och query", () => {
    expect(
      authPathFromUrl(
        "https://workeatout.se/api/auth/verify-email?token=abc",
        "/api/auth",
      ),
    ).toBe("/verify-email");
  });

  it("normaliserar ../ innan jämförelsen", () => {
    expect(
      authPathFromUrl(
        "https://workeatout.se/api/auth/verify-email/../admin/list-users",
        "/api/auth",
      ),
    ).toBe("/admin/list-users");
  });

  it("en adress utanför basePath ger null", () => {
    expect(
      authPathFromUrl(
        "https://workeatout.se/api/authx/verify-email",
        "/api/auth",
      ),
    ).toBeNull();
  });
});
