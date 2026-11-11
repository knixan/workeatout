"use server";

import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import { discardUploadSchema } from "@/lib/schemas/upload";
import { deleteUnusedUpload } from "@/lib/services/uploads";
import { requireAdmin } from "@/lib/session";

// Receptbilder i admin. Filen laddas upp till UploadThing från receptformuläret
// (src/lib/uploadthing.ts) och sparas på receptet med formuläret
// (admin-recipes.ts). Här släpps bara en fil som aldrig sparades. Varje action
// kräver admin (admin-guard.test.ts kontrollerar det).
//
// Ordning: 1) admin, 2) zod, 3) service.

/**
 * Raderar en uppladdad bild som admin bytte ut eller tog bort innan
 * receptet sparades. En bild som ett recept använder rörs aldrig
 * (deleteUnusedUpload kontrollerar det i databasen). Inget att revalidera.
 */
export async function discardRecipeImage(
  input: unknown,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = discardUploadSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  // Kastar aldrig – en fil som blir kvar städas bort senare.
  await deleteUnusedUpload(parsed.data.key);
  return success("Bilden är borttagen");
}
