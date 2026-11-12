import { describe, expect, it } from "vitest";

import {
  DEFAULT_RETURN_TO,
  safeReturnTo,
  withReturnTo,
} from "@/lib/rules/return-to";

describe("safeReturnTo", () => {
  it.each([
    "/inkopslista",
    "/recept/kanelgrot-med-kvarg-och-bar",
    "/recept?maltid=frukost&dag=2&plats=frukost",
    "/konto#radera",
  ])("godtar den interna sökvägen %s", (path) => {
    expect(safeReturnTo(path)).toBe(path);
  });

  it.each([
    ["en annan webbplats", "https://evil.se"],
    ["http utan s", "http://evil.se/vecka"],
    ["protokollrelativ adress", "//evil.se"],
    ["protokollrelativ med sökväg", "//evil.se/vecka"],
    ["omvänt snedstreck", "/\\evil.se"],
    ["bara omvända snedstreck", "\\\\evil.se"],
    ["javascript:", "javascript:alert(1)"],
    ["data:", "data:text/html,<script>alert(1)</script>"],
    ["relativ sökväg", "vecka"],
    ["kodade snedstreck", "%2F%2Fevil.se"],
    ["dubbelkodade snedstreck", "%252F%252Fevil.se"],
    ["tab mellan snedstrecken", "/\t/evil.se"],
    ["radbrytning mellan snedstrecken", "/\n/evil.se"],
    ["tom sträng", ""],
  ])("avvisar %s", (_, value) => {
    expect(safeReturnTo(value)).toBe(DEFAULT_RETURN_TO);
  });

  it.each(["/%2F%2Fevil.se", "/%2f/evil.se", "/%5C%5Cevil.se"])(
    "avvisar kodade snedstreck i sökvägen (%s)",
    (value) => {
      expect(safeReturnTo(value)).toBe(DEFAULT_RETURN_TO);
    },
  );

  it("godtar kodade snedstreck i query-strängen", () => {
    expect(safeReturnTo("/recept?sok=a%2Fb")).toBe("/recept?sok=a%2Fb");
  });

  it.each([undefined, null, 42, ["/inkopslista"]])(
    "avvisar sådant som inte är en sträng (%s)",
    (value) => {
      expect(safeReturnTo(value)).toBe(DEFAULT_RETURN_TO);
    },
  );

  it("avvisar mycket långa adresser", () => {
    expect(safeReturnTo(`/${"a".repeat(3000)}`)).toBe(DEFAULT_RETURN_TO);
  });

  it("skickar inte tillbaka till inloggningen eller registreringen", () => {
    expect(safeReturnTo("/logga-in")).toBe(DEFAULT_RETURN_TO);
    expect(safeReturnTo("/registrera?till=/vecka")).toBe(DEFAULT_RETURN_TO);
  });
});

describe("withReturnTo", () => {
  it("lägger till ?till= med kodad adress", () => {
    expect(withReturnTo("/logga-in", "/inkopslista")).toBe(
      "/logga-in?till=%2Finkopslista",
    );
  });

  it("behåller receptets egna parametrar", () => {
    const url = withReturnTo("/logga-in", "/recept?maltid=frukost&dag=2");
    expect(new URLSearchParams(url.split("?")[1]).get("till")).toBe(
      "/recept?maltid=frukost&dag=2",
    );
  });

  it("utelämnar ?till= för standardsidan, saknad eller ogiltig adress", () => {
    expect(withReturnTo("/logga-in", undefined)).toBe("/logga-in");
    expect(withReturnTo("/logga-in", DEFAULT_RETURN_TO)).toBe("/logga-in");
    expect(withReturnTo("/logga-in", "https://evil.se")).toBe("/logga-in");
  });
});
