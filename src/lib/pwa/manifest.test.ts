import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { APP_MANIFEST } from "@/lib/pwa/manifest";
import { ROUTES } from "@/lib/routes";

describe("APP_MANIFEST", () => {
  it("öppnas som en egen app, utan webbläsarens adressfält", () => {
    expect(APP_MANIFEST.display).toBe("standalone");
  });

  it("startar i matdagboken, inom appens scope", () => {
    expect(APP_MANIFEST.start_url).toBe(ROUTES.diary);
    expect(APP_MANIFEST.start_url.startsWith(APP_MANIFEST.scope)).toBe(true);
  });

  it("har ikonerna som Android och PWABuilder kräver: 192, 512 och maskable", () => {
    const icons = APP_MANIFEST.icons.map(
      (icon) => `${icon.sizes} ${icon.purpose}`,
    );
    expect(icons).toEqual(
      expect.arrayContaining([
        "192x192 any",
        "512x512 any",
        "512x512 maskable",
      ]),
    );
  });

  it("har genvägar till appens inloggade sidor, inom scope", () => {
    const urls = APP_MANIFEST.shortcuts.map((shortcut) => shortcut.url);
    expect(urls).toEqual([ROUTES.diaryAdd, ROUTES.shoppingList, ROUTES.week]);
    for (const url of urls) {
      expect(url.startsWith(APP_MANIFEST.scope)).toBe(true);
    }
  });

  it("pekar bara på ikoner och skärmbilder som finns i public/", () => {
    const shortcutIcons = APP_MANIFEST.shortcuts.flatMap((s) => s.icons);
    for (const icon of [
      ...APP_MANIFEST.icons,
      ...shortcutIcons,
      ...APP_MANIFEST.screenshots,
    ]) {
      expect(existsSync(path.join("public", icon.src))).toBe(true);
    }
  });
});
