// Kontrollerar temats färger i src/app/globals.css mot WCAG AA (beslut #19).
// Byter du en färg och testet går sönder: välj en färg som klarar kravet,
// eller ändra hur färgen används – sänk inte kravet här.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { AA_LARGE, AA_TEXT, contrastRatio } from "@/lib/rules/contrast";

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

/** Variablerna i ett block, t.ex. `:root { … }` – bara hexfärger. */
function colors(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [
      m[1],
      m[2].toLowerCase(),
    ]),
  );
}

const light = colors(":root");
// Mörkt läge: det som .dark ändrar, resten (t.ex. nav-*) från :root.
const dark = { ...light, ...colors(".dark") };

/** [förgrund, bakgrund, krav] – det komponenterna faktiskt använder. */
const PAIRS: [string, string, number][] = [
  ["foreground", "background", AA_TEXT],
  ["foreground", "card", AA_TEXT],
  ["muted-foreground", "background", AA_TEXT],
  ["muted-foreground", "card", AA_TEXT],
  // Knappar
  ["primary-foreground", "primary", AA_TEXT],
  ["primary-foreground", "primary-hover", AA_TEXT],
  ["secondary-foreground", "secondary", AA_TEXT],
  ["secondary-foreground", "secondary-hover", AA_TEXT],
  ["highlight-foreground", "highlight", AA_TEXT],
  ["highlight-foreground", "highlight-hover", AA_TEXT],
  // Färgad text (rubriker, länkar som "Visa upplägg")
  ["primary", "background", AA_TEXT],
  ["primary", "card", AA_TEXT],
  ["highlight", "card", AA_TEXT],
  ["secondary", "card", AA_TEXT],
  // Navbar, footer och hero – mörka i båda lägena
  ["nav-foreground", "nav", AA_TEXT],
  ["nav-muted", "nav", AA_TEXT],
  ["nav-highlight", "nav", AA_TEXT],
  ["nav-foreground", "nav-hover", AA_TEXT],
  ["nav-secondary", "nav", AA_LARGE],
  // Mörkrosa knappar i navbaren och heron, samma i båda lägena
  ["nav-cta-foreground", "nav-cta", AA_TEXT],
  ["nav-cta-foreground", "nav-cta-hover", AA_TEXT],
  // "LEV BÄTTRE!" i heron är stor text
  ["nav-cta", "nav", AA_LARGE],
];

describe.each([
  ["ljust läge", light],
  ["mörkt läge", dark],
])("temats kontrast – %s", (_, theme) => {
  it.each(PAIRS)("%s på %s klarar %s:1", (fg, bg, required) => {
    expect(theme[fg], `--${fg} saknas`).toBeDefined();
    expect(theme[bg], `--${bg} saknas`).toBeDefined();
    expect(contrastRatio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(
      required,
    );
  });
});
