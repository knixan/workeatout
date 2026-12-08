import "server-only";
import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  isLoggableDate,
  dateKeyToDate,
  todayKey,
} from "@/lib/rules/diary-date";
import { isAmountAllowed } from "@/lib/rules/food-log";
import { portionFactors, scaleNutrition } from "@/lib/rules/portion";
import {
  FOOD_DIARY_CONSENT_VERSION,
  FoodLogSource,
  FoodLogUnit,
  MEAL_SLOT_DIARY_MEAL,
  type DiaryMeal,
  type FoodLogError,
  type LogAiFoodsInput,
  type LogCustomFoodInput,
} from "@/lib/schemas/food-log";
import { FOOD_PHOTO_CONSENT_VERSION } from "@/lib/schemas/gemini";
import { toLogRow } from "@/lib/rules/food-photo";

// Matdagboken (#38). Hälsodata (GDPR art. 9): visas bara för användaren,
// loggas aldrig (inga console.log med innehåll) och syns inte för admin.
//
// Varje funktion tar userId (från sessionen) och filtrerar på det i frågan.
// Samtycket kontrolleras i samma fråga: en post skrivs bara till en
// matdagbok med aktuellt samtycke (FoodDiary med rätt consentVersion). Utan
// samtycke finns ingen FoodDiary – och då inga poster.

/** Matdagboken med aktuellt samtycke – villkoret i varje skrivning. */
function consentedDiary(userId: string) {
  return { userId, consentVersion: FOOD_DIARY_CONSENT_VERSION };
}

export type FoodDiary = {
  /** Om samtycket gäller den nuvarande texten. Annars frågar appen igen. */
  hasConsent: boolean;
  consentedAt: Date;
  kcalGoal: number | null;
  /** Samtycket till foto (#61) gäller den nuvarande texten. */
  hasPhotoConsent: boolean;
  photoConsentedAt: Date | null;
};

/**
 * Användarens matdagbok, eller null om hen aldrig gett samtycke (eller har
 * tagit tillbaka det). `cache`: layout och sida frågar bara en gång.
 */
export const getFoodDiary = cache(
  async (userId: string): Promise<FoodDiary | null> => {
    const diary = await prisma.foodDiary.findUnique({
      where: { userId },
      select: {
        consentVersion: true,
        consentedAt: true,
        kcalGoal: true,
        aiConsentedAt: true,
        aiConsentVersion: true,
      },
    });
    if (!diary) {
      return null;
    }
    return {
      hasConsent: diary.consentVersion === FOOD_DIARY_CONSENT_VERSION,
      consentedAt: diary.consentedAt,
      kcalGoal: diary.kcalGoal,
      hasPhotoConsent:
        diary.aiConsentedAt !== null &&
        diary.aiConsentVersion === FOOD_PHOTO_CONSENT_VERSION,
      photoConsentedAt: diary.aiConsentedAt,
    };
  },
);

/**
 * Om användaren får skicka foto till Gemini just nu: samtycke till både
 * matdagboken och foto, med de nuvarande texterna. Villkoret i frågan.
 */
export async function hasFoodPhotoConsent(userId: string): Promise<boolean> {
  const count = await prisma.foodDiary.count({
    where: {
      ...consentedDiary(userId),
      aiConsentVersion: FOOD_PHOTO_CONSENT_VERSION,
      aiConsentedAt: { not: null },
    },
  });
  return count > 0;
}

/** Samtycke till foto. Kräver att matdagboken är startad. */
export async function giveFoodPhotoConsent(
  userId: string,
): Promise<FoodLogResult> {
  const { count } = await prisma.foodDiary.updateMany({
    where: consentedDiary(userId),
    data: {
      aiConsentedAt: new Date(),
      aiConsentVersion: FOOD_PHOTO_CONSENT_VERSION,
    },
  });
  return count > 0 ? { ok: true, data: [] } : fail("noConsent");
}

/** Tar tillbaka samtycket till foto. Loggen och nyckeln ligger kvar. */
export async function withdrawFoodPhotoConsent(userId: string): Promise<void> {
  await prisma.foodDiary.updateMany({
    where: { userId },
    data: { aiConsentedAt: null, aiConsentVersion: null },
  });
}

/** Ger samtycke (eller förnyar det efter en ny text). Loggen ligger kvar. */
export async function giveConsent(userId: string): Promise<void> {
  const consent = {
    consentedAt: new Date(),
    consentVersion: FOOD_DIARY_CONSENT_VERSION,
  };
  await prisma.foodDiary.upsert({
    where: { userId },
    create: { userId, ...consent },
    update: consent,
  });
}

/**
 * Tar tillbaka samtycket: matdagboken raderas och hela loggen med den
 * (Cascade). Går inte att ångra. Inget att radera → inget händer.
 */
export async function withdrawConsent(userId: string): Promise<void> {
  await prisma.foodDiary.deleteMany({ where: { userId } });
}

/** Ett eget dagsmål, eller null för inget mål. Kräver samtycke. */
export async function setKcalGoal(
  userId: string,
  kcalGoal: number | null,
): Promise<FoodLogResult> {
  const { count } = await prisma.foodDiary.updateMany({
    where: consentedDiary(userId),
    data: { kcalGoal },
  });
  return count === 1 ? { ok: true, data: [] } : fail("noConsent");
}

// ─── Läsa ────────────────────────────────────────────────────────────────────

/** En post som dagboken visar den. */
export type FoodLogEntry = {
  id: string;
  meal: DiaryMeal;
  name: string;
  source: FoodLogSource;
  amount: number;
  unit: FoodLogUnit;
  kcalPerBase: number;
  proteinPerBase: number;
  carbsPerBase: number;
  fatPerBase: number;
};

/**
 * Dagens poster, äldst först. Tom lista utan samtycke – en läsning visar
 * aldrig loggen för den som inte (längre) har samtyckt.
 */
export async function getDiaryEntries(
  userId: string,
  dateKey: string,
): Promise<FoodLogEntry[]> {
  const entries = await prisma.foodLogEntry.findMany({
    where: { diary: consentedDiary(userId), date: dateKeyToDate(dateKey) },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      meal: true,
      name: true,
      source: true,
      amount: true,
      unit: true,
      kcalPerBase: true,
      proteinPerBase: true,
      carbsPerBase: true,
      fatPerBase: true,
    },
  });
  return entries.map((entry) => ({
    ...entry,
    amount: entry.amount.toNumber(),
  }));
}

/** Ett livsmedel som användaren nyligen loggat – visas överst när man söker. */
export type RecentFood = {
  id: number;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

const RECENT_FOODS = 8;

/** De senast loggade livsmedlen (Livsmedelsverket), senast först, utan dubbletter. */
export async function getRecentFoods(userId: string): Promise<RecentFood[]> {
  const entries = await prisma.foodLogEntry.findMany({
    where: { diary: consentedDiary(userId), foodId: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      food: {
        select: {
          id: true,
          name: true,
          kcal: true,
          protein: true,
          carbs: true,
          fat: true,
        },
      },
    },
  });
  const foods = new Map<number, RecentFood>();
  for (const { food } of entries) {
    if (food && !foods.has(food.id)) {
      foods.set(food.id, food);
    }
  }
  return [...foods.values()].slice(0, RECENT_FOODS);
}

// ─── Skriva ──────────────────────────────────────────────────────────────────

/** Id:n på posterna som skapades – för Ångra i notisen. */
export type FoodLogResult =
  { ok: true; data: string[] } | { ok: false; error: FoodLogError };

function fail(error: FoodLogError): { ok: false; error: FoodLogError } {
  return { ok: false, error };
}

/** Id:t på matdagboken med aktuellt samtycke, eller null. */
async function consentedDiaryId(userId: string): Promise<string | null> {
  const diary = await prisma.foodDiary.findFirst({
    where: consentedDiary(userId),
    select: { id: true },
  });
  return diary?.id ?? null;
}

/** Datumet som Date, eller null om det ligger i framtiden eller för långt bak. */
function loggableDate(dateKey: string): Date | null {
  return isLoggableDate(dateKey, todayKey(new Date()))
    ? dateKeyToDate(dateKey)
    : null;
}

const MENU_ENTRY_SELECT = {
  slot: true,
  mealPlan: { select: { portionLevel: true } },
  recipe: {
    select: {
      id: true,
      title: true,
      kcal: true,
      protein: true,
      carbs: true,
      fat: true,
      ingredients: {
        select: { ingredient: { select: { portionRole: true } } },
      },
    },
  },
} satisfies Prisma.MealPlanEntrySelect;

type MenuEntryRow = Prisma.MealPlanEntryGetPayload<{
  select: typeof MENU_ENTRY_SELECT;
}>;

/**
 * En rad i menyn → en post: receptets värden per portion, omräknade efter
 * menyns portionsstorlek (samma som veckan och receptet visar).
 */
function menuEntryData(
  row: MenuEntryRow,
  diaryId: string,
  date: Date,
  portions: number,
) {
  const { recipe } = row;
  const nutrition = scaleNutrition(
    recipe,
    portionFactors(
      recipe,
      recipe.ingredients.map((r) => r.ingredient.portionRole),
      row.mealPlan.portionLevel,
    ),
  );
  return {
    diaryId,
    date,
    meal: MEAL_SLOT_DIARY_MEAL[row.slot],
    name: recipe.title,
    source: FoodLogSource.menu,
    amount: portions,
    unit: FoodLogUnit.portion,
    kcalPerBase: nutrition.kcal,
    proteinPerBase: nutrition.protein,
    carbsPerBase: nutrition.carbs,
    fatPerBase: nutrition.fat,
    recipeId: recipe.id,
  };
}

/**
 * **Jag åt det här** på en måltid i menyn. Raden hittas på id OCH användarens
 * meny – en rad i någon annans meny ger samma svar som en som inte finns.
 */
export async function logMenuEntry(
  userId: string,
  input: { entryId: string; date: string; portions: number },
): Promise<FoodLogResult> {
  const date = loggableDate(input.date);
  if (!date) {
    return fail("dateOutOfRange");
  }
  const diaryId = await consentedDiaryId(userId);
  if (!diaryId) {
    return fail("noConsent");
  }
  const row = await prisma.mealPlanEntry.findFirst({
    where: { id: input.entryId, mealPlan: { userId } },
    select: MENU_ENTRY_SELECT,
  });
  if (!row) {
    return fail("menuEntryNotFound");
  }
  const entry = await prisma.foodLogEntry.create({
    data: menuEntryData(row, diaryId, date, input.portions),
    select: { id: true },
  });
  return { ok: true, data: [entry.id] };
}

/** **Jag åt allt från Dag 2**: varje måltid den dagen, en portion var. */
export async function logMenuDay(
  userId: string,
  input: { day: number; date: string },
): Promise<FoodLogResult> {
  const date = loggableDate(input.date);
  if (!date) {
    return fail("dateOutOfRange");
  }
  const diaryId = await consentedDiaryId(userId);
  if (!diaryId) {
    return fail("noConsent");
  }
  const rows = await prisma.mealPlanEntry.findMany({
    where: { day: input.day, mealPlan: { userId } },
    select: MENU_ENTRY_SELECT,
  });
  if (rows.length === 0) {
    return fail("menuDayEmpty");
  }
  const created = await prisma.foodLogEntry.createManyAndReturn({
    data: rows.map((row) => menuEntryData(row, diaryId, date, 1)),
    select: { id: true },
  });
  return { ok: true, data: created.map((entry) => entry.id) };
}

/** Ett livsmedel från Livsmedelsverket. Värdena läses ur Food, inte från klienten. */
export async function logFood(
  userId: string,
  input: { foodId: number; date: string; meal: DiaryMeal; grams: number },
): Promise<FoodLogResult> {
  const date = loggableDate(input.date);
  if (!date) {
    return fail("dateOutOfRange");
  }
  const diaryId = await consentedDiaryId(userId);
  if (!diaryId) {
    return fail("noConsent");
  }
  const food = await prisma.food.findUnique({
    where: { id: input.foodId },
    select: {
      id: true,
      name: true,
      kcal: true,
      protein: true,
      carbs: true,
      fat: true,
    },
  });
  if (!food) {
    return fail("foodNotFound");
  }
  const entry = await prisma.foodLogEntry.create({
    data: {
      diaryId,
      date,
      meal: input.meal,
      name: food.name,
      source: FoodLogSource.food,
      amount: input.grams,
      unit: FoodLogUnit.g,
      kcalPerBase: food.kcal,
      proteinPerBase: food.protein,
      carbsPerBase: food.carbs,
      fatPerBase: food.fat,
      foodId: food.id,
    },
    select: { id: true },
  });
  return { ok: true, data: [entry.id] };
}

/**
 * En skannad vara eller något användaren skriver in själv. Värdena kommer från
 * användaren – det är hens egen logg, och Open Food Facts kan ha fel.
 * Streckkoden kopplas bara till en vara som finns i FoodProduct.
 */
export async function logCustomFood(
  userId: string,
  input: LogCustomFoodInput,
): Promise<FoodLogResult> {
  const date = loggableDate(input.date);
  if (!date) {
    return fail("dateOutOfRange");
  }
  const diaryId = await consentedDiaryId(userId);
  if (!diaryId) {
    return fail("noConsent");
  }
  const product = input.barcode
    ? await prisma.foodProduct.findUnique({
        where: { barcode: input.barcode },
        select: { barcode: true },
      })
    : null;
  const entry = await prisma.foodLogEntry.create({
    data: {
      diaryId,
      date,
      meal: input.meal,
      name: input.name,
      source: input.barcode ? FoodLogSource.barcode : FoodLogSource.manual,
      amount: input.amount,
      unit: input.unit,
      kcalPerBase: input.kcal,
      proteinPerBase: input.protein,
      carbsPerBase: input.carbs,
      fatPerBase: input.fat,
      barcode: product?.barcode ?? null,
    },
    select: { id: true },
  });
  return { ok: true, data: [entry.id] };
}

/**
 * Raderna från ett foto (#61), granskade av användaren. Värdena gäller hela
 * mängden och räknas om till per 100 g (toLogRow). Alla eller ingen.
 */
export async function logAiFoods(
  userId: string,
  input: LogAiFoodsInput,
): Promise<FoodLogResult> {
  const date = loggableDate(input.date);
  if (!date) {
    return fail("dateOutOfRange");
  }
  const diaryId = await consentedDiaryId(userId);
  if (!diaryId) {
    return fail("noConsent");
  }
  const entries = await prisma.$transaction(
    input.rows.map((item) => {
      const row = toLogRow(item);
      return prisma.foodLogEntry.create({
        data: {
          diaryId,
          date,
          meal: input.meal,
          name: row.name,
          source: FoodLogSource.ai,
          amount: row.grams,
          unit: FoodLogUnit.g,
          kcalPerBase: row.kcalPer100g,
          proteinPerBase: row.proteinPer100g,
          carbsPerBase: row.carbsPer100g,
          fatPerBase: row.fatPer100g,
        },
        select: { id: true },
      });
    }),
  );
  return { ok: true, data: entries.map((entry) => entry.id) };
}

/**
 * Ändrar mängden på en post (i postens enhet). Ägarskap och samtycke ligger i
 * frågan – någon annans post matchar inte.
 */
export async function updateEntryAmount(
  userId: string,
  input: { entryId: string; amount: number },
): Promise<FoodLogResult> {
  const entry = await prisma.foodLogEntry.findFirst({
    where: { id: input.entryId, diary: consentedDiary(userId) },
    select: { unit: true },
  });
  if (!entry) {
    return fail("entryNotFound");
  }
  if (!isAmountAllowed(input.amount, entry.unit)) {
    return fail("wrongUnitAmount");
  }
  const { count } = await prisma.foodLogEntry.updateMany({
    where: { id: input.entryId, diary: { userId } },
    data: { amount: input.amount },
  });
  return count === 1
    ? { ok: true, data: [input.entryId] }
    : fail("entryNotFound");
}

/**
 * Tar bort poster (en, eller alla som just loggades när man trycker Ångra).
 * Bara användarens egna – andra id:n matchar inte. Att radera sin egen data
 * kräver inget samtycke.
 */
export async function deleteEntries(
  userId: string,
  entryIds: string[],
): Promise<FoodLogResult> {
  const { count } = await prisma.foodLogEntry.deleteMany({
    where: { id: { in: entryIds }, diary: { userId } },
  });
  return count > 0 ? { ok: true, data: [] } : fail("entryNotFound");
}
