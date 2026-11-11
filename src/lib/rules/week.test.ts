import { describe, expect, it } from "vitest";

// Importen går via @-aliaset med flit – testet visar att vitest.config.ts förstår det.
import {
  addDays,
  formatWeekRange,
  getDayOfWeek,
  getIsoWeekNumber,
  getWeekStart,
  isPastWeek,
  todayInWeek,
} from "@/lib/rules/week";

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

describe("getDayOfWeek", () => {
  it("ger 1 för måndag och 7 för söndag", () => {
    expect(getDayOfWeek(new Date("2026-11-09T12:00:00Z"))).toBe(1);
    expect(getDayOfWeek(new Date("2026-11-15T12:00:00Z"))).toBe(7);
  });

  it("byter dag vid midnatt i svensk tid", () => {
    // Söndag 23:30 UTC = måndag 00:30 i Sverige
    expect(getDayOfWeek(new Date("2026-11-15T23:30:00Z"))).toBe(1);
  });
});

describe("addDays", () => {
  it("räknar över månads- och årsskiften", () => {
    expect(addDays("2026-11-09", 6)).toBe("2026-11-15");
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-28", 6)).toBe("2027-01-03");
  });

  it("påverkas inte av sommartiden", () => {
    // Natten till 29 mars 2026 ställs klockan fram
    expect(addDays("2026-03-23", 6)).toBe("2026-03-29");
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30");
  });
});

describe("todayInWeek och isPastWeek", () => {
  const tisdag = new Date("2026-11-10T12:00:00Z");

  it("ger dagens nummer när menyn gäller den här veckan", () => {
    expect(todayInWeek("2026-11-09", tisdag)).toBe(2);
    expect(isPastWeek("2026-11-09", tisdag)).toBe(false);
  });

  it("ger null och en gammal vecka för förra veckans meny", () => {
    expect(todayInWeek("2026-11-02", tisdag)).toBeNull();
    expect(isPastWeek("2026-11-02", tisdag)).toBe(true);
  });

  it("räknar en meny från förra året som gammal", () => {
    expect(isPastWeek("2025-12-29", tisdag)).toBe(true);
  });
});

describe("getIsoWeekNumber", () => {
  it("ger veckonumret som i en svensk kalender", () => {
    expect(getIsoWeekNumber("2026-11-09")).toBe(46);
    expect(getIsoWeekNumber("2026-11-15")).toBe(46);
  });

  it("låter årets första dagar höra till förra årets sista vecka", () => {
    // 2026 börjar på en torsdag och har 53 veckor
    expect(getIsoWeekNumber("2026-12-28")).toBe(53);
    expect(getIsoWeekNumber("2027-01-03")).toBe(53);
    expect(getIsoWeekNumber("2027-01-04")).toBe(1);
  });

  it("låter årets sista dagar höra till nästa års vecka 1", () => {
    expect(getIsoWeekNumber("2024-12-30")).toBe(1);
  });
});

describe("formatWeekRange", () => {
  it("skriver månaden en gång när veckan ligger i en månad", () => {
    expect(formatWeekRange("2026-11-09", 7)).toBe("9–15 november");
  });

  it("skriver båda månaderna när veckan går över ett månadsskifte", () => {
    expect(formatWeekRange("2026-11-30", 7)).toBe("30 november – 6 december");
  });

  it("räknar bara menyns dagar", () => {
    expect(formatWeekRange("2026-11-09", 5)).toBe("9–13 november");
    expect(formatWeekRange("2026-11-09", 1)).toBe("9 november");
  });
});
