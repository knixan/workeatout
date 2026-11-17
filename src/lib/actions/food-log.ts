"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { diaryDateLabel, todayKey } from "@/lib/rules/diary-date";
import { clientIp } from "@/lib/rules/rate-limit";
import { ROUTES } from "@/lib/routes";
import {
  failure,
  success,
  successWithData,
  type ActionResult,
  type ActionResultWithData,
} from "@/lib/schemas/action-result";
import {
  DIARY_MEAL_LABELS,
  FOOD_LOG_ERRORS,
  deleteFoodLogEntriesSchema,
  giveConsentSchema,
  logCustomFoodSchema,
  logFoodSchema,
  logMenuDaySchema,
  logMenuEntrySchema,
  lookupBarcodeSchema,
  setKcalGoalSchema,
  updateFoodLogAmountSchema,
  withdrawConsentSchema,
  type DiaryMeal,
} from "@/lib/schemas/food-log";
import { dayLabel } from "@/lib/schemas/meal-plan";
import * as foodLog from "@/lib/services/food-log";
import { lookupProduct, type FoodProduct } from "@/lib/services/food-products";
import { checkRateLimit } from "@/lib/services/rate-limit";
import { requireUser } from "@/lib/session";

// Matdagboken (/dagbok, Jag åt det här i veckan). Hälsodata: användaren är
// alltid den i sessionen, servicen kontrollerar ägarskap och samtycke i
// frågan, och innehållet loggas aldrig.
//
// Ordning: 1) session, 2) zod, 3) service, 4) revalidatePath.

/** Id:n på posterna som skapades – klienten skickar dem tillbaka vid Ångra. */
type LoggedResult = ActionResultWithData<{ entryIds: string[] }>;

function revalidateDiary() {
  revalidatePath(ROUTES.diary, "layout");
}

/** "Loggat: frukost idag", "Loggat: middag tisdag 10 november". */
function loggedText(meal: DiaryMeal, date: string): string {
  const day = diaryDateLabel(date, todayKey(new Date()));
  const dayText = /^(Idag|Igår|I morgon)$/.test(day) ? day.toLowerCase() : day;
  return `Loggat: ${DIARY_MEAL_LABELS[meal].toLowerCase()} ${dayText}`;
}

/** Service-svaret → ActionResult med id:n, eller felet. */
function logged(result: foodLog.FoodLogResult, message: string): LoggedResult {
  if (!result.ok) {
    return failure(FOOD_LOG_ERRORS[result.error]);
  }
  return successWithData(message, { entryIds: result.data });
}

// ─── Samtycke och mål ────────────────────────────────────────────────────────

export async function giveFoodDiaryConsent(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = giveConsentSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    await foodLog.giveConsent(user.id);
  } catch {
    return failure();
  }

  revalidateDiary();
  revalidatePath(ROUTES.week);
  revalidatePath(ROUTES.account);
  return success("Matdagboken är startad");
}

export async function withdrawFoodDiaryConsent(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = withdrawConsentSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    await foodLog.withdrawConsent(user.id);
  } catch {
    return failure();
  }

  revalidateDiary();
  revalidatePath(ROUTES.week);
  revalidatePath(ROUTES.account);
  return success("Matdagboken är avstängd och allt du loggat är raderat");
}

export async function setKcalGoal(input: unknown): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = setKcalGoalSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await foodLog.setKcalGoal(user.id, parsed.data.kcalGoal);
    if (!result.ok) {
      return failure(FOOD_LOG_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateDiary();
  return success(
    parsed.data.kcalGoal === null ? "Målet är borttaget" : "Målet är sparat",
  );
}

// ─── Logga ───────────────────────────────────────────────────────────────────

export async function logMenuEntry(input: unknown): Promise<LoggedResult> {
  const { user } = await requireUser();

  const parsed = logMenuEntrySchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await foodLog.logMenuEntry(user.id, parsed.data);
    revalidateDiary();
    return logged(result, "Loggat i matdagboken");
  } catch {
    return failure();
  }
}

export async function logMenuDay(input: unknown): Promise<LoggedResult> {
  const { user } = await requireUser();

  const parsed = logMenuDaySchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await foodLog.logMenuDay(user.id, parsed.data);
    revalidateDiary();
    const count = result.ok ? result.data.length : 0;
    return logged(
      result,
      `${dayLabel(parsed.data.day)} är loggad: ${count} ${count === 1 ? "måltid" : "måltider"}`,
    );
  } catch {
    return failure();
  }
}

export async function logFood(input: unknown): Promise<LoggedResult> {
  const { user } = await requireUser();

  const parsed = logFoodSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await foodLog.logFood(user.id, parsed.data);
    revalidateDiary();
    return logged(result, loggedText(parsed.data.meal, parsed.data.date));
  } catch {
    return failure();
  }
}

export async function logCustomFood(input: unknown): Promise<LoggedResult> {
  const { user } = await requireUser();

  const parsed = logCustomFoodSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await foodLog.logCustomFood(user.id, parsed.data);
    revalidateDiary();
    return logged(result, loggedText(parsed.data.meal, parsed.data.date));
  } catch {
    return failure();
  }
}

// ─── Ändra och ta bort ───────────────────────────────────────────────────────

export async function updateFoodLogAmount(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = updateFoodLogAmountSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await foodLog.updateEntryAmount(user.id, parsed.data);
    if (!result.ok) {
      return failure(FOOD_LOG_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateDiary();
  return success("Mängden är ändrad");
}

/** Ta bort poster – även Ångra i notisen efter att något loggats. */
export async function deleteFoodLogEntries(
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireUser();

  const parsed = deleteFoodLogEntriesSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  try {
    const result = await foodLog.deleteEntries(user.id, parsed.data.entryIds);
    if (!result.ok) {
      return failure(FOOD_LOG_ERRORS[result.error]);
    }
  } catch {
    return failure();
  }

  revalidateDiary();
  return success(
    parsed.data.entryIds.length === 1
      ? "Borttaget ur matdagboken"
      : `${parsed.data.entryIds.length} poster borttagna ur matdagboken`,
  );
}

// ─── Streckkod ───────────────────────────────────────────────────────────────

/** Varan, eller null om Open Food Facts inte har den. */
type LookupData = { product: FoodProduct | null };

/**
 * Slår upp en streckkod. Skriver till FoodProduct (gemensamt innehåll), därför
 * en action. Ingen samtyckeskontroll: inget om användaren sparas, och
 * gränsen per konto stoppar den som skriptar uppslag.
 */
export async function lookupBarcode(
  input: unknown,
): Promise<ActionResultWithData<LookupData>> {
  const { user } = await requireUser();

  const parsed = lookupBarcodeSchema.safeParse(input);
  if (!parsed.success) {
    return failure(parsed.error.issues[0].message);
  }

  const ip = clientIp((await headers()).get("x-forwarded-for"));
  const limited = await checkRateLimit("barcode-lookup", {
    ip,
    email: user.email,
  });
  if (limited) {
    return failure(limited);
  }

  try {
    const result = await lookupProduct(parsed.data.barcode);
    switch (result.status) {
      case "found":
        return successWithData("Varan hittades", { product: result.product });
      case "notFound":
        return successWithData("Varan finns inte i Open Food Facts", {
          product: null,
        });
      case "unavailable":
        return failure(
          "Open Food Facts svarar inte just nu. Skriv in varan själv eller försök igen.",
        );
    }
  } catch {
    return failure();
  }
}
