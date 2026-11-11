import { describe, expect, it } from "vitest";

import { isActiveLink } from "@/lib/rules/nav";

describe("isActiveLink", () => {
  it("markerar sidan man står på", () => {
    expect(isActiveLink("/vecka", "/vecka")).toBe(true);
  });

  it("markerar också sidor under länken", () => {
    expect(isActiveLink("/recept/havregrynsgrot", "/recept")).toBe(true);
  });

  it("blandar inte ihop sidor som bara börjar likadant", () => {
    expect(isActiveLink("/receptbank", "/recept")).toBe(false);
  });

  it("markerar Hem bara på startsidan", () => {
    expect(isActiveLink("/", "/")).toBe(true);
    expect(isActiveLink("/vecka", "/")).toBe(false);
  });

  it("markerar aldrig länkar till ett avsnitt på startsidan", () => {
    expect(isActiveLink("/", "/#maltider")).toBe(false);
  });

  describe("Admin i huvudmenyn", () => {
    it("är markerad på alla adminsidor", () => {
      expect(isActiveLink("/admin", "/admin")).toBe(true);
      expect(isActiveLink("/admin/recept", "/admin")).toBe(true);
      expect(isActiveLink("/admin/medlemmar", "/admin")).toBe(true);
    });

    it("är inte markerad på medlemmens sidor", () => {
      expect(isActiveLink("/recept", "/admin")).toBe(false);
      expect(isActiveLink("/administration", "/admin")).toBe(false);
    });
  });

  describe("exact (adminmenyns Översikt)", () => {
    it("markerar bara sidan själv", () => {
      expect(isActiveLink("/admin", "/admin", { exact: true })).toBe(true);
    });

    it("markerar inte undersidor, som har egna länkar", () => {
      expect(isActiveLink("/admin/recept", "/admin", { exact: true })).toBe(
        false,
      );
    });

    it("utan exact markeras undersidor som vanligt", () => {
      expect(isActiveLink("/admin/recept/ny", "/admin/recept")).toBe(true);
    });
  });
});
