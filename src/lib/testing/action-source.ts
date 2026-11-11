// Hjälp för testerna som läser actions-filerna och kontrollerar att varje
// action börjar med rätt behörighetskontroll (admin-guard, member-guard).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export const ACTIONS_DIR = path.join(process.cwd(), "src", "lib", "actions");

/** Filerna i src/lib/actions som `include` släpper igenom (inga tester). */
export function actionFiles(include: (file: string) => boolean): string[] {
  return readdirSync(ACTIONS_DIR)
    .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"))
    .filter(include)
    .sort();
}

/**
 * Varje exporterad funktion i filen: namnet och början av kroppen. Varje
 * exporterad funktion i en "use server"-fil är en action.
 */
export function actionBodies(file: string): { name: string; body: string }[] {
  const source = readFileSync(path.join(ACTIONS_DIR, file), "utf8");
  return source
    .split(/^export async function /m)
    .slice(1)
    .map((action) => {
      const name = action.slice(0, action.indexOf("("));
      // Kroppen börjar vid första "{" som avslutar en rad (som Prettier skriver
      // den). En typ på samma rad, t.ex. Promise<…<{ id: string }>>, räknas inte.
      const start = action.search(/\{\r?\n/);
      return {
        name,
        body: start === -1 ? "" : action.slice(start + 1).trimStart(),
      };
    });
}
