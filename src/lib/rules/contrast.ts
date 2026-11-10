// Kontrast mellan två färger enligt WCAG 2.x. Används av testet som
// kontrollerar temats färger (theme-contrast.test.ts).

/** Relativ luminans för en färg som "#rrggbb". */
function luminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) {
    throw new Error(`Inte en färg som #rrggbb: ${hex}`);
  }
  const [r, g, b] = [0, 2, 4].map((i) => {
    const value = parseInt(match[1].slice(i, i + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Kontrastförhållandet, 1–21. WCAG AA: 4,5 för text, 3 för stor text och ikoner. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** WCAG AA för vanlig text. */
export const AA_TEXT = 4.5;
/** WCAG AA för stor text (24 px, eller 18,66 px fet) och för ikoner och ramar. */
export const AA_LARGE = 3;
