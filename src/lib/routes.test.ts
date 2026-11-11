import { describe, expect, it } from "vitest";

import {
  adminMembersPath,
  recipePath,
  recipesForMeal,
  ROUTES,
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
