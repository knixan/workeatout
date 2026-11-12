import { describe, expect, it } from "vitest";

import { adminRole, isAdmin, userRole } from "@/lib/rules/permissions";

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
  it("admin kan det som admin-sidan behöver", () => {
    expect(
      adminRole.authorize({
        user: ["set-role", "ban", "delete"],
        session: ["revoke"],
      }).success,
    ).toBe(true);
  });

  it("admin kan inte hämta medlemmar eller sessioner via better-auth", () => {
    // Medlemmarna hämtas med Prisma och select (services/members.ts).
    expect(adminRole.authorize({ user: ["list"] }).success).toBe(false);
    expect(adminRole.authorize({ user: ["get"] }).success).toBe(false);
    expect(adminRole.authorize({ session: ["list"] }).success).toBe(false);
  });

  it("admin kan inte skapa eller ändra konton", () => {
    expect(adminRole.authorize({ user: ["create"] }).success).toBe(false);
    expect(adminRole.authorize({ user: ["update"] }).success).toBe(false);
    expect(adminRole.authorize({ session: ["delete"] }).success).toBe(false);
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
