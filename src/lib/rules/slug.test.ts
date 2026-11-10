import { describe, expect, it } from "vitest";

import { slugify } from "@/lib/rules/slug";

describe("slugify", () => {
  it("gör om å, ä och ö som i v1", () => {
    expect(slugify("Äpple- och kanelgröt med protein")).toBe(
      "apple-och-kanelgrot-med-protein",
    );
    expect(slugify("Kanelgröt med kvarg och bär")).toBe(
      "kanelgrot-med-kvarg-och-bar",
    );
  });

  it("tar bort tecken som inte hör hemma i en adress", () => {
    expect(slugify("  Lax, potatis & sparris (snabb!) ")).toBe(
      "lax-potatis-sparris-snabb",
    );
  });

  it("behåller siffror", () => {
    expect(slugify("Grekisk yoghurt 0–2 % med bär")).toBe(
      "grekisk-yoghurt-0-2-med-bar",
    );
  });

  it("tar bort accenter på andra bokstäver", () => {
    expect(slugify("Crème brûlée-gröt")).toBe("creme-brulee-grot");
  });
});
