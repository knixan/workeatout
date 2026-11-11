import { describe, expect, it } from "vitest";

import {
  DATA_CONTROLLER,
  formatLegalDate,
  PRIVACY_UPDATED_AT,
  TERMS_UPDATED_AT,
} from "@/lib/schemas/legal";

describe("integritetspolicy och villkor", () => {
  it("visar datumet på svenska", () => {
    expect(formatLegalDate("2026-11-11")).toBe("11 november 2026");
    expect(formatLegalDate("2027-01-01")).toBe("1 januari 2027");
  });

  it.each([
    ["integritetspolicyn", PRIVACY_UPDATED_AT],
    ["villkoren", TERMS_UPDATED_AT],
  ])("%s har ett giltigt datum som inte ligger i framtiden", (_, date) => {
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const time = new Date(`${date}T00:00:00Z`).getTime();
    expect(Number.isNaN(time)).toBe(false);
    expect(time).toBeLessThanOrEqual(Date.now());
  });

  it("har en kontaktadress på en egen domän", () => {
    expect(DATA_CONTROLLER.email).toMatch(/^[^@\s]+@workeatout\.se$/);
  });
});
