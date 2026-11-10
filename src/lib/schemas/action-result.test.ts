import { describe, expect, it } from "vitest";

import {
  GENERIC_ERROR,
  failure,
  success,
  successWithData,
} from "@/lib/schemas/action-result";

describe("success", () => {
  it("ger ett lyckat svar med meddelandet", () => {
    expect(success("Receptet är sparat")).toEqual({
      ok: true,
      message: "Receptet är sparat",
    });
  });
});

describe("failure", () => {
  it("ger det allmänna felet när ingen text skickas med", () => {
    expect(failure()).toEqual({ ok: false, error: GENERIC_ERROR });
  });

  it("ger det allmänna felet på svenska", () => {
    expect(GENERIC_ERROR).toBe("Något gick fel. Försök igen.");
  });

  it("ger ett fel som användaren kan åtgärda", () => {
    expect(failure("Välj minst ett recept")).toEqual({
      ok: false,
      error: "Välj minst ett recept",
    });
  });
});

describe("successWithData", () => {
  it("ger ett lyckat svar med meddelandet och datan", () => {
    expect(successWithData("Receptet är skapat", { id: "r1" })).toEqual({
      ok: true,
      message: "Receptet är skapat",
      data: { id: "r1" },
    });
  });
});
