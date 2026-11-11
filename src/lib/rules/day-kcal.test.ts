import { describe, expect, it } from "vitest";

import { dayKcalSpan, dayKcalSpanText } from "@/lib/rules/day-kcal";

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
      "En hel dag med frukost, två mellanmål, lunch, middag och kvällsmat ger i snitt ca 1 640 kcal. " +
        "Spannet är stort. Den lättaste dagen landar på ca 1 275 kcal och den tyngsta på ca 2 055 kcal, eller ca 2 205 kcal med såser. " +
        "Vilka recept man väljer spelar alltså mer roll än snittet.",
    );
  });

  it("utelämnar såserna när det inte finns några", () => {
    const text = dayKcalSpanText({
      average: 1640,
      min: 1275,
      max: 2055,
      maxWithSauces: null,
    });
    expect(text).toContain("den tyngsta på ca 2 055 kcal. Vilka recept");
    expect(text).not.toContain("såser");
  });
});
