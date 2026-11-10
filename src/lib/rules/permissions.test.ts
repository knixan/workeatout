import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { admin } from "better-auth/plugins";
import { beforeEach, describe, expect, it } from "vitest";

import {
  adminPluginOptions,
  adminRole,
  isAdmin,
  userRole,
} from "@/lib/rules/permissions";

describe("isAdmin", () => {
  it("admin är admin", () => {
    expect(isAdmin("admin")).toBe(true);
  });

  it("flera roller med admin bland dem är admin", () => {
    expect(isAdmin("user,admin")).toBe(true);
    expect(isAdmin("user, admin")).toBe(true);
  });

  it("user är inte admin", () => {
    expect(isAdmin("user")).toBe(false);
  });

  it("saknad roll räknas som user", () => {
    expect(isAdmin(null)).toBe(false);
    expect(isAdmin(undefined)).toBe(false);
    expect(isAdmin("")).toBe(false);
  });

  it("en roll som bara liknar admin är inte admin", () => {
    expect(isAdmin("Admin")).toBe(false);
    expect(isAdmin("administrator")).toBe(false);
    expect(isAdmin("superadmin")).toBe(false);
  });
});

describe("rollernas behörigheter", () => {
  it("admin kan lista medlemmar och byta roll", () => {
    expect(
      adminRole.authorize({ user: ["list", "get", "set-role"] }).success,
    ).toBe(true);
  });

  it("admin kan inte impersonera någon", () => {
    expect(adminRole.authorize({ user: ["impersonate"] }).success).toBe(false);
    expect(adminRole.authorize({ user: ["impersonate-admins"] }).success).toBe(
      false,
    );
  });

  it("admin kan inte byta lösenord eller e-post åt någon", () => {
    expect(adminRole.authorize({ user: ["set-password"] }).success).toBe(false);
    expect(adminRole.authorize({ user: ["set-email"] }).success).toBe(false);
  });

  it("en vanlig medlem får ingenting i admin-API:t", () => {
    expect(userRole.authorize({ user: ["list"] }).success).toBe(false);
    expect(userRole.authorize({ user: ["set-role"] }).success).toBe(false);
  });
});

// better-auth på riktigt, med minnet som databas och samma admin-inställningar
// som appen (src/lib/auth.ts). Bevisar att klienten aldrig kan sätta sin roll.
describe("admin-pluginet i better-auth", () => {
  type Row = Record<string, unknown>;
  let db: Record<string, Row[]>;
  let auth: ReturnType<typeof createTestAuth>;

  function createTestAuth() {
    return betterAuth({
      secret: "testhemlighet-som-ar-minst-trettiotva-tecken-lang",
      baseURL: "http://localhost:3000",
      database: memoryAdapter(db),
      emailAndPassword: { enabled: true },
      rateLimit: { enabled: false },
      logger: { disabled: true },
      telemetry: { enabled: false },
      plugins: [admin(adminPluginOptions)],
    });
  }

  beforeEach(() => {
    db = { user: [], session: [], account: [], verification: [] };
    auth = createTestAuth();
  });

  /** Registrerar och ger kakan som loggar in som användaren. */
  async function signUp(email: string, extra: Row = {}) {
    const { headers } = await auth.api.signUpEmail({
      body: { email, password: "langtlosenord123", name: "Anna", ...extra },
      returnHeaders: true,
    });
    const cookie = headers.get("set-cookie")?.split(";")[0] ?? "";
    return new Headers({ cookie });
  }

  function findUser(email: string) {
    return db.user.find((u) => u.email === email);
  }

  it("nya medlemmar får rollen user", async () => {
    await signUp("anna@exempel.se");
    expect(findUser("anna@exempel.se")?.role).toBe("user");
  });

  it("rollen kan inte sättas vid registrering", async () => {
    await expect(
      signUp("anna@exempel.se", { role: "admin" }),
    ).rejects.toMatchObject({ body: { code: "FIELD_NOT_ALLOWED" } });
    expect(findUser("anna@exempel.se")).toBeUndefined();
  });

  it("rollen kan inte sättas via updateUser", async () => {
    const headers = await signUp("anna@exempel.se");
    await expect(
      auth.api.updateUser({
        headers,
        // Inte en del av typen – precis som ett förfalskat anrop.
        body: { role: "admin" } as never,
      }),
    ).rejects.toMatchObject({ body: { code: "FIELD_NOT_ALLOWED" } });
    expect(findUser("anna@exempel.se")?.role).toBe("user");
  });

  it("spärren kan inte hävas via updateUser", async () => {
    const headers = await signUp("anna@exempel.se");
    await expect(
      auth.api.updateUser({ headers, body: { banned: true } as never }),
    ).rejects.toMatchObject({ body: { code: "FIELD_NOT_ALLOWED" } });
  });

  it("en medlem kan inte ge sig själv admin-rollen med setRole", async () => {
    const headers = await signUp("anna@exempel.se");
    const userId = findUser("anna@exempel.se")?.id as string;
    await expect(
      auth.api.setRole({ headers, body: { userId, role: "admin" } }),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(findUser("anna@exempel.se")?.role).toBe("user");
  });

  it("en admin kan byta roll på en medlem", async () => {
    const adminHeaders = await signUp("admin@exempel.se");
    findUser("admin@exempel.se")!.role = "admin";
    await signUp("anna@exempel.se");
    const userId = findUser("anna@exempel.se")?.id as string;

    await auth.api.setRole({
      headers: adminHeaders,
      body: { userId, role: "admin" },
    });
    expect(findUser("anna@exempel.se")?.role).toBe("admin");
  });

  it("en admin kan inte impersonera en medlem", async () => {
    const adminHeaders = await signUp("admin@exempel.se");
    findUser("admin@exempel.se")!.role = "admin";
    await signUp("anna@exempel.se");
    const userId = findUser("anna@exempel.se")?.id as string;

    await expect(
      auth.api.impersonateUser({ headers: adminHeaders, body: { userId } }),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("en admin kan inte sätta lösenord åt en medlem", async () => {
    const adminHeaders = await signUp("admin@exempel.se");
    findUser("admin@exempel.se")!.role = "admin";
    await signUp("anna@exempel.se");
    const userId = findUser("anna@exempel.se")?.id as string;

    await expect(
      auth.api.setUserPassword({
        headers: adminHeaders,
        body: { userId, newPassword: "nyttlosenord123" },
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
  });
});
