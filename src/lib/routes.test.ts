import { describe, expect, it } from "vitest";

import { adminMembersPath, ROUTES } from "@/lib/routes";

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
