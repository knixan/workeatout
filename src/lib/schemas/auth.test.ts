import { describe, expect, it } from "vitest";

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  resendVerificationSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/schemas/auth";

const anna = {
  name: " Anna Andersson ",
  email: " Anna@Exempel.SE ",
  password: "hemligt-losenord",
  acceptTerms: "on",
};

function firstError(result: {
  success: boolean;
  error?: { issues: { message: string }[] };
}) {
  return result.error?.issues[0]?.message;
}

describe("signUpSchema", () => {
  it("trimmar namnet och gör e-posten till gemener", () => {
    expect(signUpSchema.parse(anna)).toEqual({
      name: "Anna Andersson",
      email: "anna@exempel.se",
      password: "hemligt-losenord",
      acceptTerms: true,
    });
  });

  it("trimmar aldrig lösenordet", () => {
    const result = signUpSchema.parse({
      ...anna,
      password: " med mellanslag ",
    });
    expect(result.password).toBe(" med mellanslag ");
  });

  it("kräver att villkoren är godkända", () => {
    // En tom ruta skickar ingenting i formuläret.
    expect(
      firstError(signUpSchema.safeParse({ ...anna, acceptTerms: undefined })),
    ).toBe("Du behöver godkänna villkoren och integritetspolicyn");
    expect(
      signUpSchema.safeParse({ ...anna, acceptTerms: "off" }).success,
    ).toBe(false);
  });

  it("har samma lösenordsgränser som better-auth", () => {
    const kort = "a".repeat(PASSWORD_MIN_LENGTH - 1);
    const lang = "a".repeat(PASSWORD_MAX_LENGTH + 1);
    expect(signUpSchema.safeParse({ ...anna, password: kort }).success).toBe(
      false,
    );
    expect(signUpSchema.safeParse({ ...anna, password: lang }).success).toBe(
      false,
    );
    expect(
      signUpSchema.safeParse({
        ...anna,
        password: "a".repeat(PASSWORD_MIN_LENGTH),
      }).success,
    ).toBe(true);
  });

  it("stoppar en ogiltig e-post och ett tomt namn", () => {
    expect(firstError(signUpSchema.safeParse({ ...anna, email: "anna" }))).toBe(
      "Skriv en giltig e-postadress, t.ex. namn@exempel.se",
    );
    expect(firstError(signUpSchema.safeParse({ ...anna, name: "   " }))).toBe(
      "Skriv ditt namn",
    );
  });

  it("stoppar fält som saknas eller har fel typ", () => {
    expect(signUpSchema.safeParse({}).success).toBe(false);
    expect(signUpSchema.safeParse({ ...anna, email: 42 }).success).toBe(false);
  });
});

describe("signInSchema", () => {
  it("gör e-posten till gemener, som vid registreringen", () => {
    expect(
      signInSchema.parse({ email: "ANNA@exempel.se", password: "x" }),
    ).toEqual({ email: "anna@exempel.se", password: "x" });
  });

  it("kollar inte minsta längd – ett kort lösenord är bara fel lösenord", () => {
    expect(
      signInSchema.safeParse({ email: "anna@exempel.se", password: "kort" })
        .success,
    ).toBe(true);
  });

  it("kräver ett lösenord", () => {
    expect(
      firstError(
        signInSchema.safeParse({ email: "anna@exempel.se", password: "" }),
      ),
    ).toBe("Skriv ditt lösenord");
  });
});

describe("resendVerificationSchema", () => {
  it("gör e-posten till gemener och stoppar en ogiltig adress", () => {
    expect(
      resendVerificationSchema.parse({ email: " Anna@Exempel.se" }),
    ).toEqual({ email: "anna@exempel.se" });
    expect(resendVerificationSchema.safeParse({ email: "anna" }).success).toBe(
      false,
    );
  });
});
