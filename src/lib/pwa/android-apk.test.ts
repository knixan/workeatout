import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ROUTES } from "@/lib/routes";

// Knappen på /appen (#87) laddar ner filen från public/. Saknas den, eller
// ignoreras den av git (*.apk står i .gitignore), länkar sidan till en 404.
describe("Android-appen på /appen", () => {
  const file = path.join("public", ROUTES.androidApk);

  it("finns i public/ och är inte tom", () => {
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeGreaterThan(100_000);
  });

  it("är en riktig APK (zip-fil)", async () => {
    const { readFile } = await import("node:fs/promises");
    const head = (await readFile(file)).subarray(0, 2).toString("latin1");
    expect(head).toBe("PK");
  });

  it("ignoreras inte av git, så att den kommer med i deployen", () => {
    // git check-ignore avslutar med kod 1 när filen inte ignoreras.
    const ignored = (() => {
      try {
        execFileSync("git", ["check-ignore", "-q", file]);
        return true;
      } catch {
        return false;
      }
    })();
    expect(ignored).toBe(false);
  });
});
