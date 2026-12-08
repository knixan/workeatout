"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { geminiErrorKind } from "@/lib/rules/gemini-errors";
import { clientIp } from "@/lib/rules/rate-limit";
import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  type ActionResult,
} from "@/lib/schemas/action-result";
import {
  deleteGeminiKeySchema,
  GEMINI_ERRORS,
  geminiKeySchema,
} from "@/lib/schemas/gemini";
import {
  deleteGeminiKey,
  saveGeminiKey,
} from "@/lib/services/gemini-credentials";
import { checkRateLimit } from "@/lib/services/rate-limit";
import { requireUser } from "@/lib/session";

// Medlemmens egen Gemini-nyckel på Mitt konto (#61). Nyckeln kommer bara in
// hit – den skickas aldrig tillbaka till klienten och loggas aldrig.
//
// Ordning: 1) session, 2) zod, 3) service, 4) revalidatePath.

function revalidateKeyPages() {
  revalidatePath(ROUTES.account);
  revalidatePath(ROUTES.diaryAdd);
}

export async function saveGeminiKeyAction(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = geminiKeySchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const ip = clientIp((await headers()).get("x-forwarded-for"));
  const limited = await checkRateLimit("gemini-key", {
    ip,
    email: user.email,
  });
  if (limited) {
    return failure(limited);
  }

  try {
    await saveGeminiKey(user.id, parsed.data.apiKey);
  } catch (error) {
    const kind = geminiErrorKind(error);
    if (kind && kind !== "invalidKey") {
      return failure(GEMINI_ERRORS[kind]);
    }
    // Ett annat fel från Google vid kontrollen (t.ex. 400) betyder nästan
    // alltid att nyckeln är fel.
    if (
      kind === "invalidKey" ||
      (error instanceof Error && error.name === "ApiError")
    ) {
      return failure(GEMINI_ERRORS.invalidKey);
    }
    return failure();
  }

  revalidateKeyPages();
  return success("Nyckeln är sparad");
}

export async function deleteGeminiKeyAction(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = deleteGeminiKeySchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    await deleteGeminiKey(user.id);
  } catch {
    return failure();
  }

  revalidateKeyPages();
  return success("Nyckeln är borttagen");
}
