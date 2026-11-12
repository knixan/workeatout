// Roller och behörigheter för better-auths admin-plugin. Används både på
// servern (src/lib/auth.ts) och i klienten (src/lib/auth-client.ts), så filen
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
 * Admin hanterar medlemmar men kan inte ta över deras konton. Därför saknas:
 * - `impersonate`, `impersonate-admins` – logga in som någon annan (och se
 *   deras veckomeny, som är hälsodata),
 * - `set-password`, `set-email` – byta lösenord eller e-post åt någon, vilket
 *   också ger tillgång till kontot,
 * - `set-phone` – vi har inga telefonnummer.
 */
export const adminRole = ac.newRole({
  user: ["create", "list", "get", "update", "set-role", "ban", "delete"],
  session: ["list", "revoke", "delete"],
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

/**
 * better-auth-vägar som inte går att anropa över HTTP (/api/auth/*) – bara
 * från våra server actions via `auth.api`. `/delete-user` släpper annars
 * igenom en radering utan lösenord om sessionen är yngre än ett dygn, så en
 * upplåst inloggad telefon skulle räcka. Vår action kräver alltid lösenordet.
 * `/sign-up/email` skapar annars ett konto utan att villkoren är godkända.
 * Vår action signUp kräver bocken (signUpSchema.acceptTerms).
 */
export const DISABLED_AUTH_PATHS = [
  "/delete-user",
  "/delete-user/callback",
  "/sign-up/email",
];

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
