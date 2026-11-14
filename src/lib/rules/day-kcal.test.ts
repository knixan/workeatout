import { describe, expect, it } from "vitest";

import {
  dayKcalSpan,
  dayKcalSpanText,
  isOutsideKcalSpan,
  kcalSpanText,
  mealKcalSpans,
} from "@/lib/rules/day-kcal";

const recept = [
  { meal: "frukost" as const, kcal: 250 },
  { meal: "frukost" as const, kcal: 350 },
  { meal: "mellanmal" as const, kcal: 150 },
  { meal: "mellanmal" as const, kcal: 230 },
  { meal: "lunch_middag" as const, kcal: 300 },
  { meal: "lunch_middag" as const, kcal: 440 },
  { meal: "kvallsmat" as const, kcal: 200 },
  { meal: "kall_sas" as const, kcal: 25 },
  { meal: "kall_sas" as const, kcal: 75 },
];

describe("dayKcalSpan", () => {
  it("räknar mellanmål och lunch/middag två gånger, men inte såserna i lättaste dagen", () => {
    // 250 + 2×150 + 2×300 + 200
    expect(dayKcalSpan(recept)?.min).toBe(1350);
    // 350 + 2×230 + 2×440 + 200
    expect(dayKcalSpan(recept)?.max).toBe(1890);
  });

  it("lägger till den tyngsta såsen till både lunch och middag", () => {
    expect(dayKcalSpan(recept)?.maxWithSauces).toBe(1890 + 2 * 75);
  });

  it("ger snittet per måltid, summerat för dagen och avrundat till tiotal", () => {
    // 300 + 2×190 + 2×370 + 200 = 1620
    expect(dayKcalSpan(recept)?.average).toBe(1620);
    expect(
      dayKcalSpan([...recept, { meal: "kvallsmat", kcal: 207 }])?.average,
    ).toBe(1620); // 1623,5 → 1620
  });

  it("ger null när en måltid saknar recept", () => {
    expect(
      dayKcalSpan(recept.filter((r) => r.meal !== "kvallsmat")),
    ).toBeNull();
    expect(dayKcalSpan([])).toBeNull();
  });

  it("ger ingen dag med såser när det inte finns några såser", () => {
    const utanSaser = recept.filter((r) => r.meal !== "kall_sas");
    expect(dayKcalSpan(utanSaser)?.maxWithSauces).toBeNull();
  });
});

describe("dayKcalSpanText", () => {
  it("visar värdena som ungefärliga, med svenska tusentalsavgränsare", () => {
    const text = dayKcalSpanText({
      average: 1640,
      min: 1275,
      max: 2055,
      maxWithSauces: 2205,
    });
    expect(text).toBe(
      "En hel dag med alla måltider ger i snitt ca 1 640 kcal, " +
        "men beroende på vilka recept du väljer kan det bli allt från ca 1 275 kcal till ca 2 055 kcal (ca 2 205 kcal med såser).",
    );
  });

  it("utelämnar såserna när det inte finns några", () => {
    const text = dayKcalSpanText({
      average: 1640,
      min: 1275,
      max: 2055,
      maxWithSauces: null,
    });
    expect(text).toMatch(/till ca 2 055 kcal.$/);
    expect(text).not.toContain("såser");
  });
});

describe("mealKcalSpans", () => {
  it("ger lättaste och tyngsta receptet per måltid", () => {
    const spans = mealKcalSpans(recept);
    expect(spans.lunch_middag).toEqual({ min: 300, max: 440 });
    expect(spans.kall_sas).toEqual({ min: 25, max: 75 });
    expect(spans.kvallsmat).toEqual({ min: 200, max: 200 });
  });

  it("utelämnar måltider utan recept", () => {
    const spans = mealKcalSpans(recept.filter((r) => r.meal !== "frukost"));
    expect(spans.frukost).toBeUndefined();
    expect(mealKcalSpans([])).toEqual({});
  });
});

describe("kcalSpanText", () => {
  it("visar spannet som ungefärligt", () => {
    expect(kcalSpanText({ min: 270, max: 440 })).toBe("ca 270–440 kcal");
  });

  it("visar ett värde när det bara finns ett recept", () => {
    expect(kcalSpanText({ min: 200, max: 200 })).toBe("ca 200 kcal");
  });

  it("använder svenska tusentalsavgränsare", () => {
    // Intl ger ett hårt mellanslag (U+00A0), så att talet inte bryts.
    expect(kcalSpanText({ min: 900, max: 1200 })).toBe("ca 900–1 200 kcal");
  });
});

describe("isOutsideKcalSpan", () => {
  const span = { min: 270, max: 440 };

  it("räknar gränserna som innanför", () => {
    expect(isOutsideKcalSpan(270, span)).toBe(false);
    expect(isOutsideKcalSpan(440, span)).toBe(false);
  });

  it("varnar under och över spannet", () => {
    expect(isOutsideKcalSpan(269, span)).toBe(true);
    expect(isOutsideKcalSpan(441, span)).toBe(true);
  });
});
