import { describe, expect, it } from "vitest";

import {
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  forgotPasswordSchema,
  resetPasswordSchema,
  resendVerificationSchema,
  signInSchema,
  signUpSchema,
  changePasswordSchema,
  deleteAccountSchema,
  updateNameSchema,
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

describe("forgotPasswordSchema", () => {
  it("gör e-posten till gemener, som vid inloggningen", () => {
    expect(forgotPasswordSchema.parse({ email: "ANNA@exempel.se " })).toEqual({
      email: "anna@exempel.se",
    });
  });
});

describe("resetPasswordSchema", () => {
  const nytt = {
    token: "abc123",
    password: "ett-nytt-losenord",
    confirmPassword: "ett-nytt-losenord",
  };

  it("godtar två likadana lösenord", () => {
    expect(resetPasswordSchema.parse(nytt)).toEqual(nytt);
  });

  it("säger till när lösenorden inte är likadana – vid det andra fältet", () => {
    const result = resetPasswordSchema.safeParse({
      ...nytt,
      confirmPassword: "ett-annat-losenord",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      message: "Lösenorden är inte likadana",
      path: ["confirmPassword"],
    });
  });

  it("har samma gränser som vid registreringen", () => {
    const kort = "a".repeat(PASSWORD_MIN_LENGTH - 1);
    expect(
      resetPasswordSchema.safeParse({
        ...nytt,
        password: kort,
        confirmPassword: kort,
      }).success,
    ).toBe(false);
  });

  it("kräver länkens token", () => {
    expect(resetPasswordSchema.safeParse({ ...nytt, token: "" }).success).toBe(
      false,
    );
  });
});

describe("updateNameSchema", () => {
  it("trimmar namnet, som vid registreringen", () => {
    expect(updateNameSchema.parse({ name: " Anna " })).toEqual({
      name: "Anna",
    });
  });

  it("stoppar ett tomt eller för långt namn", () => {
    expect(firstError(updateNameSchema.safeParse({ name: "  " }))).toBe(
      "Skriv ditt namn",
    );
    expect(
      updateNameSchema.safeParse({ name: "a".repeat(NAME_MAX_LENGTH + 1) })
        .success,
    ).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  const byte = {
    currentPassword: "gammalt-losenord",
    newPassword: "nytt-losenord-123",
    confirmPassword: "nytt-losenord-123",
  };

  it("godtar ett nytt lösenord som skrivits två gånger", () => {
    expect(changePasswordSchema.parse(byte)).toEqual(byte);
  });

  it("kräver det nuvarande lösenordet", () => {
    expect(
      firstError(
        changePasswordSchema.safeParse({ ...byte, currentPassword: "" }),
      ),
    ).toBe("Skriv ditt lösenord");
  });

  it("har samma gränser för det nya lösenordet som vid registreringen", () => {
    const kort = "a".repeat(PASSWORD_MIN_LENGTH - 1);
    expect(
      changePasswordSchema.safeParse({
        ...byte,
        newPassword: kort,
        confirmPassword: kort,
      }).success,
    ).toBe(false);
  });

  it("säger till när lösenorden inte är likadana – vid det andra fältet", () => {
    const result = changePasswordSchema.safeParse({
      ...byte,
      confirmPassword: "nagot-annat-123",
    });
    expect(result.error?.issues[0]).toMatchObject({
      message: "Lösenorden är inte likadana",
      path: ["confirmPassword"],
    });
  });

  it("stoppar ett nytt lösenord som är samma som det gamla", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "samma-losenord",
      newPassword: "samma-losenord",
      confirmPassword: "samma-losenord",
    });
    expect(result.error?.issues[0]).toMatchObject({
      message: "Välj ett annat lösenord än det du har nu",
      path: ["newPassword"],
    });
  });
});

describe("deleteAccountSchema", () => {
  it("kräver lösenordet", () => {
    expect(firstError(deleteAccountSchema.safeParse({ password: "" }))).toBe(
      "Skriv ditt lösenord",
    );
    expect(deleteAccountSchema.safeParse({}).success).toBe(false);
  });

  it("kollar inte minsta längd – ett kort lösenord är bara fel lösenord", () => {
    expect(deleteAccountSchema.safeParse({ password: "kort" }).success).toBe(
      true,
    );
  });
});
