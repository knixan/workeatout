import { describe, expect, it } from "vitest";

import {
  isRecentSignIn,
  RECENT_SIGN_IN_MINUTES,
} from "@/lib/rules/session-freshness";

const nu = new Date("2026-12-21T12:00:00Z");
const minuterSedan = (min: number) => new Date(nu.getTime() - min * 60_000);

describe("isRecentSignIn", () => {
  it("en inloggning för en stund sedan räknas som ny", () => {
    expect(isRecentSignIn(minuterSedan(0), nu)).toBe(true);
    expect(isRecentSignIn(minuterSedan(RECENT_SIGN_IN_MINUTES - 1), nu)).toBe(
      true,
    );
  });

  it(`efter ${RECENT_SIGN_IN_MINUTES} minuter måste man logga in igen`, () => {
    expect(isRecentSignIn(minuterSedan(RECENT_SIGN_IN_MINUTES), nu)).toBe(
      false,
    );
    expect(isRecentSignIn(minuterSedan(60 * 24), nu)).toBe(false);
  });

  it("en tid i framtiden räknas inte som ny", () => {
    expect(isRecentSignIn(minuterSedan(-5), nu)).toBe(false);
  });
});
