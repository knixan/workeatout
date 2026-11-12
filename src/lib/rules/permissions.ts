// Roller och behörigheter för better-auths admin-plugin. Används av
// src/lib/auth.ts och av testerna (src/lib/testing/test-auth.ts), så filen
// får inte importera prisma, auth eller env.
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";

export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

/** Rollen nya användare får. Klienten kan aldrig välja en annan. */
export const DEFAULT_ROLE: Role = "user";
/** Roller som räknas som admin. */
export const ADMIN_ROLES: Role[] = ["admin"];

export const ac = createAccessControl(defaultStatements);

/**
 * Minsta behörighet: bara det som src/lib/actions/admin-members.ts använder,
 * alltså byta roll (setRole), spärra och häva spärren (banUser, unbanUser),
 * radera (removeUser) och logga ut medlemmen överallt (revokeUserSessions).
 *
 * Därför saknas bland annat:
 * - `list`, `get` och `session: list` – medlemmarna hämtas med Prisma och
 *   `select` (src/lib/services/members.ts). better-auth lämnar ut hela
 *   user-objektet och sessionernas IP-adress, webbläsare och token,
 * - `create`, `update` – appen har inget flöde för att skapa eller ändra konton,
 * - `impersonate`, `impersonate-admins` – logga in som någon annan (och se
 *   deras veckomeny, som är hälsodata),
 * - `set-password`, `set-email` – byta lösenord eller e-post åt någon, vilket
 *   också ger tillgång till kontot.
 */
export const adminRole = ac.newRole({
  user: ["set-role", "ban", "delete"],
  session: ["revoke"],
});

/** Vanliga medlemmar får inget i admin-API:t. */
export const userRole = ac.newRole({
  user: [],
  session: [],
});

export const roles = { user: userRole, admin: adminRole } satisfies Record<
  Role,
  unknown
>;

/** Samma inställningar på servern (`admin()`) och i testerna. */
export const adminPluginOptions = {
  ac,
  roles,
  defaultRole: DEFAULT_ROLE,
  adminRoles: ADMIN_ROLES,
};

/**
 * Är användaren admin? better-auth sparar flera roller som "user,admin".
 * Saknas rollen (äldre konton) gäller standardrollen.
 */
export function isAdmin(role: string | null | undefined): boolean {
  const userRoles = (role || DEFAULT_ROLE).split(",").map((r) => r.trim());
  return userRoles.some((r) => (ADMIN_ROLES as string[]).includes(r));
}
