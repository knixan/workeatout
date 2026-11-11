// Varje action för inloggade (Mitt konto, veckomenyn …) ska börja med
// requireUser() – en server action är en öppen POST-adress som vem som helst
// kan anropa, även utan att ha sidan uppe. Användar-id:t tas från sessionen.
// Undantag: admin (admin-guard.test.ts) och auth.ts – inloggningen själv.
import { describe, expect, it } from "vitest";

import { actionBodies, actionFiles } from "@/lib/testing/action-source";

const files = actionFiles(
  (file) => !file.startsWith("admin-") && file !== "auth.ts",
);

describe("medlems-actions", () => {
  it("finns (annars testar testet ingenting)", () => {
    expect(files).toContain("week-plan.ts");
  });

  it.each(files)("varje action i %s börjar med requireUser()", (file) => {
    const actions = actionBodies(file);
    expect(actions.length).toBeGreaterThan(0);
    for (const { name, body } of actions) {
      // Sessionen får sparas, t.ex. `const { user } = …` för userId.
      expect(body, name).toMatch(
        /^(const (\w+|\{ \w+ \}) = )?await requireUser\(\);/,
      );
    }
  });
});
