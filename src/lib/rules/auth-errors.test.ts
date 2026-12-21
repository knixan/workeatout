import { describe, expect, it } from "vitest";

import {
  ACCOUNT_BANNED,
  BANNED_USER_CODE,
  EMAIL_NOT_VERIFIED,
  INVALID_CREDENTIALS,
  RESET_LINK_INVALID,
  TOO_MANY_ATTEMPTS,
  WRONG_PASSWORD,
  authErrorMessage,
  socialSignInErrorMessage,
  verificationLinkError,
} from "@/lib/rules/auth-errors";
import { GENERIC_ERROR } from "@/lib/schemas/action-result";

describe("authErrorMessage", () => {
  it("ber en overifierad användare bekräfta e-posten vid inloggning", () => {
    expect(authErrorMessage("sign-in", 403)).toBe(EMAIL_NOT_VERIFIED);
  });

  it("säger att kontot är spärrat – inte att e-posten är obekräftad", () => {
    expect(authErrorMessage("sign-in", 403, BANNED_USER_CODE)).toBe(
      ACCOUNT_BANNED,
    );
    expect(authErrorMessage("sign-in", 403, "EMAIL_NOT_VERIFIED")).toBe(
      EMAIL_NOT_VERIFIED,
    );
  });

  it("säger aldrig något om kontot när man ber om en ny länk", () => {
    expect(authErrorMessage("resend-verification", 403)).toBe(GENERIC_ERROR);
    expect(authErrorMessage("resend-verification", 400)).toBe(GENERIC_ERROR);
    expect(authErrorMessage("resend-verification", 429)).toBe(
      TOO_MANY_ATTEMPTS,
    );
  });

  it("ger samma svar för okänd e-post och fel lösenord vid inloggning", () => {
    expect(authErrorMessage("sign-in", 401)).toBe(INVALID_CREDENTIALS);
  });

  it("säger till när det har blivit för många försök", () => {
    expect(authErrorMessage("sign-in", 429)).toBe(TOO_MANY_ATTEMPTS);
    expect(authErrorMessage("sign-up", 429)).toBe(TOO_MANY_ATTEMPTS);
  });

  it("ger det allmänna felet för allt annat", () => {
    expect(authErrorMessage("sign-in", 500)).toBe(GENERIC_ERROR);
    expect(authErrorMessage("sign-up", 422)).toBe(GENERIC_ERROR);
    expect(authErrorMessage("sign-in", undefined)).toBe(GENERIC_ERROR);
  });

  it("nämner aldrig att e-posten redan finns vid registrering", () => {
    for (const status of [400, 401, 403, 409, 422, 500, undefined]) {
      expect(authErrorMessage("sign-up", status)).not.toMatch(/finns/i);
    }
  });
});

describe("verificationLinkError", () => {
  it("ger inget fel när länken fungerade", () => {
    expect(verificationLinkError(undefined)).toBeNull();
    expect(verificationLinkError("")).toBeNull();
  });

  it("säger att länken har gått ut", () => {
    expect(verificationLinkError("TOKEN_EXPIRED")?.title).toBe(
      "Länken har gått ut",
    );
  });

  it("ger samma text för alla andra fel – även okända koder", () => {
    const ogiltig = verificationLinkError("INVALID_TOKEN");
    expect(ogiltig?.title).toBe("Länken fungerar inte");
    expect(verificationLinkError("USER_NOT_FOUND")).toEqual(ogiltig);
    expect(verificationLinkError("<script>")).toEqual(ogiltig);
  });
});

describe("authErrorMessage – lösenord", () => {
  it("säger att återställningslänken har gått ut eller använts", () => {
    expect(authErrorMessage("reset-password", 400)).toBe(RESET_LINK_INVALID);
  });

  it("avslöjar inget när man ber om en länk", () => {
    for (const status of [400, 401, 403, 404, 500, undefined]) {
      expect(authErrorMessage("forgot-password", status)).toBe(GENERIC_ERROR);
    }
    expect(authErrorMessage("forgot-password", 429)).toBe(TOO_MANY_ATTEMPTS);
  });
});

describe("authErrorMessage – mitt konto", () => {
  it("säger att lösenordet är fel när man byter lösenord eller raderar kontot", () => {
    expect(authErrorMessage("change-password", 400)).toBe(WRONG_PASSWORD);
    expect(authErrorMessage("delete-account", 400)).toBe(WRONG_PASSWORD);
  });

  it("säger till när det har blivit för många försök", () => {
    expect(authErrorMessage("change-password", 429)).toBe(TOO_MANY_ATTEMPTS);
    expect(authErrorMessage("delete-account", 429)).toBe(TOO_MANY_ATTEMPTS);
  });

  it("ger det allmänna felet för allt annat", () => {
    expect(authErrorMessage("change-password", 500)).toBe(GENERIC_ERROR);
    expect(authErrorMessage("delete-account", undefined)).toBe(GENERIC_ERROR);
    expect(authErrorMessage("update-name", 400)).toBe(GENERIC_ERROR);
  });
});

describe("socialSignInErrorMessage", () => {
  it("inget fel utan kod", () => {
    expect(socialSignInErrorMessage(undefined)).toBeNull();
    expect(socialSignInErrorMessage("")).toBeNull();
  });

  it("säger vad som hände när det går att åtgärda", () => {
    expect(socialSignInErrorMessage("access_denied")).toMatch(/avbröts/);
    expect(socialSignInErrorMessage("email_not_verified")).toMatch(
      /Bekräfta din e-postadress/,
    );
    expect(socialSignInErrorMessage("BANNED_USER")).toBe(ACCOUNT_BANNED);
  });

  it("avslöjar inte att e-posten redan har ett konto", () => {
    const text = socialSignInErrorMessage("account_not_linked");
    expect(text).not.toMatch(/finns redan|redan ett konto/i);
  });

  it("visar aldrig koden från URL:en", () => {
    for (const code of [
      "state_mismatch",
      "<script>alert(1)</script>",
      "toString",
      "__proto__",
    ]) {
      expect(socialSignInErrorMessage(code)).toBe(GENERIC_ERROR);
    }
  });
});
