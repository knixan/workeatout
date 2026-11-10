// better-auth på riktigt, med minnet som databas och samma regler som appen
// (createTestAuth). Bevisar det som server actions och klienten förlitar sig
// på: rollen går inte att sätta, admin kan inte ta över konton, och kontot
// går bara att ändra eller radera med rätt lösenord.
import { beforeEach, describe, expect, it } from "vitest";

import { createTestAuth, TEST_PASSWORD } from "@/lib/testing/test-auth";

let t: ReturnType<typeof createTestAuth>;

beforeEach(() => {
  t = createTestAuth();
});

describe("roller", () => {
  it("nya medlemmar får rollen user", async () => {
    await t.signUp("anna@exempel.se");
    expect(t.findUser("anna@exempel.se")?.role).toBe("user");
  });

  it("rollen kan inte sättas vid registrering", async () => {
    await expect(
      t.signUp("anna@exempel.se", { role: "admin" }),
    ).rejects.toMatchObject({ body: { code: "FIELD_NOT_ALLOWED" } });
    expect(t.findUser("anna@exempel.se")).toBeUndefined();
  });

  it("rollen kan inte sättas via updateUser", async () => {
    const headers = await t.signUp("anna@exempel.se");
    await expect(
      t.auth.api.updateUser({
        headers,
        // Inte en del av typen – precis som ett förfalskat anrop.
        body: { role: "admin" } as never,
      }),
    ).rejects.toMatchObject({ body: { code: "FIELD_NOT_ALLOWED" } });
    expect(t.findUser("anna@exempel.se")?.role).toBe("user");
  });

  it("spärren kan inte ändras via updateUser", async () => {
    const headers = await t.signUp("anna@exempel.se");
    await expect(
      t.auth.api.updateUser({ headers, body: { banned: true } as never }),
    ).rejects.toMatchObject({ body: { code: "FIELD_NOT_ALLOWED" } });
  });

  it("en medlem kan inte ge sig själv admin-rollen med setRole", async () => {
    const headers = await t.signUp("anna@exempel.se");
    const userId = t.findUser("anna@exempel.se")?.id as string;
    await expect(
      t.auth.api.setRole({ headers, body: { userId, role: "admin" } }),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(t.findUser("anna@exempel.se")?.role).toBe("user");
  });

  it("en admin kan byta roll på en medlem", async () => {
    const adminHeaders = await t.signUp("admin@exempel.se");
    t.makeAdmin("admin@exempel.se");
    await t.signUp("anna@exempel.se");
    const userId = t.findUser("anna@exempel.se")?.id as string;

    await t.auth.api.setRole({
      headers: adminHeaders,
      body: { userId, role: "admin" },
    });
    expect(t.findUser("anna@exempel.se")?.role).toBe("admin");
  });

  it("en admin kan inte impersonera en medlem", async () => {
    const adminHeaders = await t.signUp("admin@exempel.se");
    t.makeAdmin("admin@exempel.se");
    await t.signUp("anna@exempel.se");
    const userId = t.findUser("anna@exempel.se")?.id as string;

    await expect(
      t.auth.api.impersonateUser({ headers: adminHeaders, body: { userId } }),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("en admin kan inte sätta lösenord åt en medlem", async () => {
    const adminHeaders = await t.signUp("admin@exempel.se");
    t.makeAdmin("admin@exempel.se");
    await t.signUp("anna@exempel.se");
    const userId = t.findUser("anna@exempel.se")?.id as string;

    await expect(
      t.auth.api.setUserPassword({
        headers: adminHeaders,
        body: { userId, newPassword: "nyttlosenord123" },
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
  });
});

describe("byta lösenord", () => {
  it("fel nuvarande lösenord ger 400 och ändrar ingenting", async () => {
    const headers = await t.signUp("anna@exempel.se");
    await expect(
      t.auth.api.changePassword({
        headers,
        body: {
          currentPassword: "fel-losenord",
          newPassword: "nyttlosenord123",
          revokeOtherSessions: true,
        },
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
    await expect(t.signIn("anna@exempel.se")).resolves.toBeDefined();
  });

  it("loggar ut alla andra enheter och fungerar med det nya lösenordet", async () => {
    const phone = await t.signUp("anna@exempel.se");
    const laptop = await t.signIn("anna@exempel.se");

    await t.auth.api.changePassword({
      headers: phone,
      body: {
        currentPassword: TEST_PASSWORD,
        newPassword: "nyttlosenord123",
        revokeOtherSessions: true,
      },
    });

    expect(await t.auth.api.getSession({ headers: laptop })).toBeNull();
    await expect(t.signIn("anna@exempel.se")).rejects.toMatchObject({
      statusCode: 401,
    });
    await expect(
      t.signIn("anna@exempel.se", "nyttlosenord123"),
    ).resolves.toBeDefined();
  });
});

describe("logga ut på alla enheter", () => {
  it("tar bort alla sessioner – även den här", async () => {
    const phone = await t.signUp("anna@exempel.se");
    const laptop = await t.signIn("anna@exempel.se");

    // Samma två anrop som signOutEverywhere i src/lib/actions/account.ts.
    await t.auth.api.revokeSessions({ headers: phone });
    await t.auth.api.signOut({ headers: phone });

    expect(await t.auth.api.getSession({ headers: phone })).toBeNull();
    expect(await t.auth.api.getSession({ headers: laptop })).toBeNull();
    expect(t.db.session).toHaveLength(0);
  });
});

describe("radera konto", () => {
  it("fel lösenord ger 400 och raderar ingenting", async () => {
    const headers = await t.signUp("anna@exempel.se");
    await expect(
      t.auth.api.deleteUser({ headers, body: { password: "fel-losenord" } }),
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(t.findUser("anna@exempel.se")).toBeDefined();
  });

  it("rätt lösenord raderar användaren, inloggningen och alla sessioner", async () => {
    const phone = await t.signUp("anna@exempel.se");
    await t.signIn("anna@exempel.se");
    await t.signUp("bertil@exempel.se");

    await t.auth.api.deleteUser({
      headers: phone,
      body: { password: TEST_PASSWORD },
    });

    expect(t.findUser("anna@exempel.se")).toBeUndefined();
    const bertil = t.findUser("bertil@exempel.se");
    // Bara Bertils rader finns kvar.
    expect(t.db.user).toHaveLength(1);
    expect(t.db.account.every((a) => a.userId === bertil?.id)).toBe(true);
    expect(t.db.session.every((s) => s.userId === bertil?.id)).toBe(true);
  });

  it("går inte att anropa över HTTP – bara från vår action med lösenord", async () => {
    // En färsk session räcker annars för better-auth: utan lösenord raderas
    // kontot. Därför är vägen avstängd (DISABLED_AUTH_PATHS).
    const headers = await t.signUp("anna@exempel.se");
    headers.set("origin", "http://localhost:3000");
    headers.set("content-type", "application/json");

    const response = await t.auth.handler(
      new Request("http://localhost:3000/api/auth/delete-user", {
        method: "POST",
        headers,
        body: "{}",
      }),
    );

    expect(response.status).toBe(404);
    expect(t.findUser("anna@exempel.se")).toBeDefined();
  });
});
