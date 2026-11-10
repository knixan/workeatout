import { describe, expect, it } from "vitest";

import {
  INVALID_CREDENTIALS,
  TOO_MANY_ATTEMPTS,
  authErrorMessage,
} from "@/lib/rules/auth-errors";
import { GENERIC_ERROR } from "@/lib/schemas/action-result";

describe("authErrorMessage", () => {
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
