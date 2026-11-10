import { describe, expect, it } from "vitest";

// Importen går via @-aliaset med flit – testet visar att vitest.config.ts förstår det.
import { getWeekStart } from "@/lib/rules/week";

describe("getWeekStart", () => {
  it("ger måndagen för en dag mitt i veckan", () => {
    // Tisdag 10 november 2026
    expect(getWeekStart(new Date("2026-11-10T12:00:00Z"))).toBe("2026-11-09");
  });

  it("ger samma dag när det redan är måndag", () => {
    expect(getWeekStart(new Date("2026-11-09T08:00:00Z"))).toBe("2026-11-09");
  });

  it("räknar söndag till veckan som började i måndags", () => {
    expect(getWeekStart(new Date("2026-11-15T20:00:00Z"))).toBe("2026-11-09");
  });

  it("byter vecka vid midnatt i svensk tid, inte i UTC", () => {
    // Söndag 23:30 UTC = måndag 00:30 i Sverige (vintertid, UTC+1)
    expect(getWeekStart(new Date("2026-11-15T23:30:00Z"))).toBe("2026-11-16");
    // Söndag 22:30 UTC = söndag 23:30 i Sverige – fortfarande förra veckan
    expect(getWeekStart(new Date("2026-11-15T22:30:00Z"))).toBe("2026-11-09");
  });

  it("byter vecka vid midnatt även under sommartid (UTC+2)", () => {
    // Söndag 22:30 UTC = måndag 00:30 i Sverige
    expect(getWeekStart(new Date("2026-06-14T22:30:00Z"))).toBe("2026-06-15");
  });

  it("klarar natten när sommartiden börjar", () => {
    // Söndag 29 mars 2026, klockan ställs fram – fortfarande veckan som började 23 mars
    expect(getWeekStart(new Date("2026-03-29T01:30:00Z"))).toBe("2026-03-23");
  });

  it("räknar veckan över årsskiftet", () => {
    // Fredag 1 januari 2027
    expect(getWeekStart(new Date("2027-01-01T12:00:00Z"))).toBe("2026-12-28");
  });

  it("använder den tidszon som skickas in", () => {
    // Måndag 00:30 i Sverige är fortfarande söndag i UTC
    expect(getWeekStart(new Date("2026-11-15T23:30:00Z"), "UTC")).toBe(
      "2026-11-09",
    );
  });
});
