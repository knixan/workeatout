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
});
