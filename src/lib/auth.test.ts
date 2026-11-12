// better-auth på riktigt, med minnet som databas och samma regler som appen
// (createTestAuth). Bevisar det som server actions och klienten förlitar sig
// på: rollen går inte att sätta, admin kan inte ta över konton, och kontot
// går bara att ändra eller radera med rätt lösenord.
import { beforeEach, describe, expect, it } from "vitest";

import { SESSION_EXPIRES_DAYS } from "@/lib/rules/retention";
import { createTestAuth, TEST_PASSWORD } from "@/lib/testing/test-auth";

let t: ReturnType<typeof createTestAuth>;

beforeEach(() => {
  t = createTestAuth();
});

describe("registrering", () => {
  it("går inte att göra över HTTP utan att godkänna villkoren", async () => {
    // Bocken för villkoren kontrolleras i vår action signUp. better-auths egen
    // väg skulle skapa kontot ändå, därför är den stängd (publicAuthRoutesOnly).
    const response = await t.auth.handler(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          email: "anna@exempel.se",
          password: TEST_PASSWORD,
          name: "Anna",
        }),
      }),
    );

    expect(response.status).toBe(404);
    expect(t.findUser("anna@exempel.se")).toBeUndefined();
  });

  it("fungerar från servern, som i vår action", async () => {
    await t.signUp("anna@exempel.se");
    expect(t.findUser("anna@exempel.se")).toBeDefined();
  });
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

  it("städar efter kontot (deleteAccountLeftovers)", async () => {
    const headers = await t.signUp("anna@exempel.se");
    const userId = t.findUser("anna@exempel.se")?.id;

    await t.auth.api.deleteUser({ headers, body: { password: TEST_PASSWORD } });

    expect(t.cleanedUp).toEqual([userId]);
  });

  it("går inte att anropa över HTTP – bara från vår action med lösenord", async () => {
    // En färsk session räcker annars för better-auth: utan lösenord raderas
    // kontot. Därför är vägen stängd (publicAuthRoutesOnly).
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

describe("admin hanterar medlemmar", () => {
  /** En admin och medlemmen Anna, inloggad på två enheter. */
  async function setup() {
    const adminHeaders = await t.signUp("admin@exempel.se");
    t.makeAdmin("admin@exempel.se");
    const phone = await t.signUp("anna@exempel.se");
    const laptop = await t.signIn("anna@exempel.se");
    const userId = t.findUser("anna@exempel.se")?.id as string;
    const adminId = t.findUser("admin@exempel.se")?.id as string;
    return { adminHeaders, adminId, phone, laptop, userId };
  }

  it("en vanlig medlem kan inte lista, spärra eller radera andra", async () => {
    const { userId } = await setup();
    const bertil = await t.signUp("bertil@exempel.se");

    await expect(
      t.auth.api.listUsers({ headers: bertil, query: {} }),
    ).rejects.toMatchObject({ statusCode: 403 });
    await expect(
      t.auth.api.banUser({ headers: bertil, body: { userId } }),
    ).rejects.toMatchObject({ statusCode: 403 });
    await expect(
      t.auth.api.removeUser({ headers: bertil, body: { userId } }),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(t.findUser("anna@exempel.se")?.banned).toBeFalsy();
  });

  it("spärren loggar ut medlemmen överallt och stoppar inloggningen", async () => {
    const { adminHeaders, phone, laptop, userId } = await setup();

    await t.auth.api.banUser({ headers: adminHeaders, body: { userId } });

    expect(await t.auth.api.getSession({ headers: phone })).toBeNull();
    expect(await t.auth.api.getSession({ headers: laptop })).toBeNull();
    // Koden skiljer spärren från en obekräftad e-post (också 403).
    await expect(t.signIn("anna@exempel.se")).rejects.toMatchObject({
      statusCode: 403,
      body: { code: "BANNED_USER" },
    });
  });

  it("efter att spärren hävts kan medlemmen logga in igen", async () => {
    const { adminHeaders, userId } = await setup();
    await t.auth.api.banUser({ headers: adminHeaders, body: { userId } });

    await t.auth.api.unbanUser({ headers: adminHeaders, body: { userId } });

    await expect(t.signIn("anna@exempel.se")).resolves.toBeDefined();
  });

  it("logga ut överallt tar bort alla medlemmens sessioner", async () => {
    const { adminHeaders, phone, laptop, userId } = await setup();

    await t.auth.api.revokeUserSessions({
      headers: adminHeaders,
      body: { userId },
    });

    expect(await t.auth.api.getSession({ headers: phone })).toBeNull();
    expect(await t.auth.api.getSession({ headers: laptop })).toBeNull();
    // Admins egen session finns kvar.
    expect(
      await t.auth.api.getSession({ headers: adminHeaders }),
    ).not.toBeNull();
  });

  it("admin kan inte spärra eller radera sig själv", async () => {
    const { adminHeaders, adminId } = await setup();

    await expect(
      t.auth.api.banUser({ headers: adminHeaders, body: { userId: adminId } }),
    ).rejects.toMatchObject({ statusCode: 400 });
    await expect(
      t.auth.api.removeUser({
        headers: adminHeaders,
        body: { userId: adminId },
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it("radering raderar samma saker som när medlemmen gör det själv", async () => {
    const { adminHeaders, adminId, userId } = await setup();

    await t.auth.api.removeUser({ headers: adminHeaders, body: { userId } });

    expect(t.findUser("anna@exempel.se")).toBeUndefined();
    expect(t.db.account.every((a) => a.userId === adminId)).toBe(true);
    expect(t.db.session.every((s) => s.userId === adminId)).toBe(true);
    // Samma hook som vid deleteUser – inte bara user.deleteUser.afterDelete.
    expect(t.cleanedUp).toEqual([userId]);
  });
});

describe("inloggningens livslängd (står i integritetspolicyn)", () => {
  it(`en ny inloggning går ut efter ${SESSION_EXPIRES_DAYS} dagar`, async () => {
    const before = Date.now();
    await t.signUp("anna@exempel.se");
    const expiresAt = t.db.session[0].expiresAt as Date;
    const days = (expiresAt.getTime() - before) / (24 * 60 * 60 * 1000);
    expect(days).toBeCloseTo(SESSION_EXPIRES_DAYS, 2);
  });
});

describe("HTTP-vägarna (/api/auth/*)", () => {
  const BASE = "http://localhost:3000/api/auth";

  function request(path: string, init: RequestInit = {}): Promise<Response> {
    const headers = new Headers(init.headers);
    headers.set("origin", "http://localhost:3000");
    if (init.body) headers.set("content-type", "application/json");
    return t.auth.handler(new Request(`${BASE}${path}`, { ...init, headers }));
  }

  it("länken i bekräftelsemejlet fungerar", async () => {
    const response = await request(
      "/verify-email?token=ogiltig&callbackURL=%2Fbekrafta-e-post",
    );

    // Ogiltig token: better-auth skickar vidare till vår sida med ett fel – inte 404.
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toContain("/bekrafta-e-post");
  });

  it("länken för nytt lösenord fungerar", async () => {
    const response = await request(
      "/reset-password/ogiltig?callbackURL=%2Faterstall-losenord",
    );

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toContain(
      "/aterstall-losenord?error=INVALID_TOKEN",
    );
  });

  it("admin kan inte hämta medlemmars sessioner eller hela user-objektet", async () => {
    const adminHeaders = await t.signUp("admin@exempel.se");
    t.makeAdmin("admin@exempel.se");
    await t.signUp("anna@exempel.se");
    const userId = t.findUser("anna@exempel.se")?.id as string;

    const sessions = await request("/admin/list-user-sessions", {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({ userId }),
    });
    const users = await request("/admin/list-users", {
      headers: adminHeaders,
    });
    const user = await request(`/admin/get-user?id=${userId}`, {
      headers: adminHeaders,
    });

    expect(sessions.status).toBe(404);
    expect(users.status).toBe(404);
    expect(user.status).toBe(404);
  });

  it("namnet går inte att ändra förbi vårt formulär", async () => {
    const headers = await t.signUp("anna@exempel.se");

    const response = await request("/update-user", {
      method: "POST",
      headers,
      body: JSON.stringify({ name: "x".repeat(10_000) }),
    });

    expect(response.status).toBe(404);
    expect(t.findUser("anna@exempel.se")?.name).toBe("Anna");
  });

  it.each([
    ["POST", "/sign-in/email"],
    ["POST", "/sign-out"],
    ["POST", "/change-password"],
    ["POST", "/request-password-reset"],
    ["POST", "/reset-password"],
    ["POST", "/send-verification-email"],
    ["GET", "/list-sessions"],
    ["POST", "/revoke-sessions"],
    ["GET", "/get-session"],
    ["POST", "/admin/create-user"],
    ["POST", "/admin/update-user"],
    ["POST", "/admin/set-role"],
    ["POST", "/admin/ban-user"],
  ])("%s %s svarar 404", async (method, path) => {
    const response = await request(path, {
      method,
      body: method === "POST" ? "{}" : undefined,
    });
    expect(response.status).toBe(404);
  });
});
