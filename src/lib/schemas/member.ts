// Medlemmar i admin: sökningen, sidorna och indata till actions.
import { z } from "zod";

import { ROLES, type Role } from "@/lib/rules/permissions";

export const ROLE_LABELS: Record<Role, string> = {
  user: "Medlem",
  admin: "Admin",
};

export const MEMBER_SEARCH_MAX = 100;

/**
 * Sökningen (?sok=) på namn eller e-post. Tomt eller ogiltigt (t.ex. två
 * ?sok=) = ingen sökning.
 */
export const memberSearchSchema = z
  .string()
  .trim()
  .min(1)
  .max(MEMBER_SEARCH_MAX)
  .optional()
  .catch(undefined);

/** Sidan (?sida=). Allt som inte är ett heltal från 1 blir sida 1. */
export const memberPageSchema = z.coerce.number().int().min(1).catch(1);

/** Id:t på medlemmen en action gäller. Admins eget id kommer från sessionen. */
export const memberIdSchema = z.object({
  userId: z.string().min(1, "Medlemmen finns inte"),
});

export const setMemberRoleSchema = memberIdSchema.extend({
  role: z.enum(ROLES, "Välj en roll"),
});

export type SetMemberRoleInput = z.infer<typeof setMemberRoleSchema>;

/** Fel som admin kan förstå och åtgärda. */
export const MEMBER_ERRORS = {
  self: "Du kan inte ändra ditt eget konto här",
  notFound: "Medlemmen finns inte längre. Ladda om sidan.",
} as const;
