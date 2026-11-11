// Varje adminsida och varje admin-action ska kontrollera att det är en admin –
// inte bara layouten. En layout renderas inte om när man byter undersida, och
// en sidas data kan hämtas utan att layouten körs. En server action är en
// öppen POST-adress som vem som helst kan anropa. Testet läser filerna och
// stoppar en ny adminsida eller action som glömt requireAdmin().
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { actionBodies, actionFiles } from "@/lib/testing/action-source";

const ADMIN_DIR = path.join(process.cwd(), "src", "app", "(admin)");

/** Alla page.tsx och layout.tsx under (admin), som relativa sökvägar. */
function adminRouteFiles(): string[] {
  return readdirSync(ADMIN_DIR, { recursive: true, encoding: "utf8" })
    .filter((file) => /(^|[\\/])(page|layout)\.tsx$/.test(file))
    .sort();
}

/** Alla actions för admin: src/lib/actions/admin-*.ts. */
function adminActionFiles(): string[] {
  return actionFiles((file) => file.startsWith("admin-"));
}

describe("adminsidorna", () => {
  const files = adminRouteFiles();

  it("finns (annars testar testet ingenting)", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)("%s anropar requireAdmin()", (file) => {
    const source = readFileSync(path.join(ADMIN_DIR, file), "utf8");
    expect(source).toMatch(/await requireAdmin\(\)/);
  });
});

describe("admin-actions", () => {
  const files = adminActionFiles();

  it("finns (annars testar testet ingenting)", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)("varje action i %s börjar med requireAdmin()", (file) => {
    // Kroppen ska börja med kontrollen, före zod och servicen.
    const actions = actionBodies(file);
    expect(actions.length).toBeGreaterThan(0);
    for (const { name, body } of actions) {
      // Sessionen får sparas, t.ex. för admins eget id.
      expect(body, name).toMatch(/^(const \w+ = )?await requireAdmin\(\);/);
    }
  });
});
