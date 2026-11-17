import { describe, expect, it } from "vitest";

import {
  addDays,
  currentHour,
  dateKeyToDate,
  dateToDateKey,
  diaryDateLabel,
  isLoggableDate,
  isValidDateKey,
  todayKey,
} from "@/lib/rules/diary-date";

describe("todayKey", () => {
  it("räknar idag i svensk tid, inte UTC", () => {
    // 23.30 UTC den 16 november är 00.30 den 17 november i Sverige.
    expect(todayKey(new Date("2026-11-16T23:30:00Z"))).toBe("2026-11-17");
    expect(todayKey(new Date("2026-11-16T22:30:00Z"))).toBe("2026-11-16");
  });

  it("följer sommartid", () => {
    // 22.30 UTC i juli är 00.30 nästa dag (UTC+2).
    expect(todayKey(new Date("2026-07-10T22:30:00Z"))).toBe("2026-07-11");
  });
});

describe("currentHour", () => {
  it("ger timmen i svensk tid", () => {
    expect(currentHour(new Date("2026-11-17T06:15:00Z"))).toBe(7);
    expect(currentHour(new Date("2026-11-16T23:30:00Z"))).toBe(0);
  });
});

describe("isValidDateKey", () => {
  it("godtar riktiga datum", () => {
    expect(isValidDateKey("2026-11-17")).toBe(true);
    expect(isValidDateKey("2028-02-29")).toBe(true);
  });

  it("stoppar datum som inte finns och fel format", () => {
    expect(isValidDateKey("2026-02-30")).toBe(false);
    expect(isValidDateKey("2026-13-01")).toBe(false);
    expect(isValidDateKey("17/11/2026")).toBe(false);
    expect(isValidDateKey("2026-11-17T00:00")).toBe(false);
    expect(isValidDateKey(20261117)).toBe(false);
  });
});

describe("datum och databasen", () => {
  it("går fram och tillbaka utan att byta dag", () => {
    const date = dateKeyToDate("2026-11-17");
    expect(date.toISOString()).toBe("2026-11-17T00:00:00.000Z");
    expect(dateToDateKey(date)).toBe("2026-11-17");
  });

  it("lägger till och drar ifrån dagar över månads- och årsskiften", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30");
  });
});

describe("isLoggableDate", () => {
  const today = "2026-11-17";

  it("godtar idag och dagar bakåt", () => {
    expect(isLoggableDate(today, today)).toBe(true);
    expect(isLoggableDate("2026-11-01", today)).toBe(true);
  });

  it("godtar en dag framåt (annan tidszon) men inte mer", () => {
    expect(isLoggableDate("2026-11-18", today)).toBe(true);
    expect(isLoggableDate("2026-11-19", today)).toBe(false);
  });

  it("stoppar dagar för länge sedan och ogiltiga datum", () => {
    expect(isLoggableDate("2020-01-01", today)).toBe(false);
    expect(isLoggableDate("2026-02-30", today)).toBe(false);
  });
});

describe("diaryDateLabel", () => {
  const today = "2026-11-17";

  it("säger Idag, Igår och I morgon", () => {
    expect(diaryDateLabel("2026-11-17", today)).toBe("Idag");
    expect(diaryDateLabel("2026-11-16", today)).toBe("Igår");
    expect(diaryDateLabel("2026-11-18", today)).toBe("I morgon");
  });

  it("visar veckodag och datum, med år bara ett annat år", () => {
    expect(diaryDateLabel("2026-11-10", today)).toBe("tisdag 10 november");
    expect(diaryDateLabel("2025-12-31", today)).toBe("onsdag 31 december 2025");
  });
});
