import { describe, expect, it } from "vitest";

import {
  adminMembersPath,
  diaryAddPath,
  diaryPath,
  parseWeekTab,
  recipePath,
  recipesForMeal,
  ROUTES,
  weekPath,
} from "@/lib/routes";
import { weekTargetSchema } from "@/lib/schemas/meal-plan";

describe("adminMembersPath", () => {
  it("första sidan utan sökning är bara listan", () => {
    expect(adminMembersPath({})).toBe(ROUTES.adminMembers);
    expect(adminMembersPath({ search: "", page: 1 })).toBe(ROUTES.adminMembers);
  });

  it("tar med sökningen och sidan", () => {
    expect(adminMembersPath({ search: "anna", page: 2 })).toBe(
      "/admin/medlemmar?sok=anna&sida=2",
    );
  });

  it("kodar sökningen", () => {
    expect(adminMembersPath({ search: "anna@exempel.se & co" })).toBe(
      "/admin/medlemmar?sok=anna%40exempel.se+%26+co",
    );
  });
});

describe("från en plats i veckan till recepten", () => {
  const target = { day: 2, slot: "middag" as const };

  it("tar med dag och plats till receptlistan och receptet", () => {
    expect(recipesForMeal("lunch_middag", target)).toBe(
      "/recept?maltid=lunch_middag&dag=2&plats=middag",
    );
    expect(recipePath("kycklingwok", target)).toBe(
      "/recept/kycklingwok?dag=2&plats=middag",
    );
  });

  it("ger vanliga adresser utan plats", () => {
    expect(recipesForMeal("frukost")).toBe("/recept?maltid=frukost");
    expect(recipePath("kycklingwok")).toBe("/recept/kycklingwok");
  });

  it("ger en adress som weekTargetSchema läser tillbaka", () => {
    const params = new URL(recipePath("wok", target), "http://x").searchParams;
    expect(weekTargetSchema.parse(Object.fromEntries(params))).toEqual(target);
  });
});

describe("matdagbokens adresser", () => {
  it("visar idag utan datum i adressen", () => {
    expect(diaryPath()).toBe("/dagbok");
    expect(diaryPath("2026-11-17", "2026-11-17")).toBe("/dagbok");
    expect(diaryPath("2026-11-16", "2026-11-17")).toBe(
      "/dagbok?datum=2026-11-16",
    );
  });

  it("tar med datum, måltid, sätt och sökning till Lägg till", () => {
    expect(diaryAddPath({ date: "2026-11-17", meal: "lunch" })).toBe(
      "/dagbok/lagg-till?datum=2026-11-17&maltid=lunch",
    );
    expect(
      diaryAddPath({
        date: "2026-11-17",
        meal: "frukost",
        method: "streckkod",
      }),
    ).toBe("/dagbok/lagg-till?datum=2026-11-17&maltid=frukost&satt=streckkod");
    expect(
      diaryAddPath({
        date: "2026-11-17",
        meal: "frukost",
        search: "mjölk & fil",
      }),
    ).toBe(
      "/dagbok/lagg-till?datum=2026-11-17&maltid=frukost&sok=mj%C3%B6lk+%26+fil",
    );
  });
});

describe("Min veckas flikar", () => {
  it("kost är förvald och syns inte i adressen", () => {
    expect(weekPath()).toBe("/vecka");
    expect(weekPath("kost")).toBe("/vecka");
    expect(weekPath("traning")).toBe("/vecka?flik=traning");
  });

  it("okänd, saknad eller upprepad flik blir kost", () => {
    expect(parseWeekTab("traning")).toBe("traning");
    expect(parseWeekTab(undefined)).toBe("kost");
    expect(parseWeekTab("gym")).toBe("kost");
    expect(parseWeekTab(["traning", "traning"])).toBe("kost");
  });
});
