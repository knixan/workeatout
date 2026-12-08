// Matdagboken (#38): måltider, samtycke, gränser och validering.
// Enum-typerna kommer från prisma/schema.prisma. Summeringen och datumen är
// rena regler i src/lib/rules/food-log.ts och src/lib/rules/diary-date.ts.
//
// Loggen är hälsodata (GDPR art. 9): den kräver uttryckligt samtycke, visas
// bara för användaren och loggas aldrig.
import { z } from "zod";

import {
  DiaryMeal,
  FoodLogSource,
  FoodLogUnit,
  MealSlot,
} from "@/generated/prisma/enums";
import { isValidDateKey } from "@/lib/rules/diary-date";
import { isValidBarcode, normalizeBarcode } from "@/lib/rules/barcode";
import { PLAN_DAYS_MAX, PLAN_DAYS_MIN } from "@/lib/schemas/meal-plan";

export { DiaryMeal, FoodLogSource, FoodLogUnit };

// ─── Måltider ────────────────────────────────────────────────────────────────

/** Måltiderna i den ordning de visas. */
export const DIARY_MEALS = Object.values(DiaryMeal);

export const DIARY_MEAL_LABELS: Record<DiaryMeal, string> = {
  frukost: "Frukost",
  lunch: "Lunch",
  middag: "Middag",
  kvallsmat: "Kvällsmat",
  mellanmal: "Mellanmål",
};

/**
 * Vilken måltid i dagboken en plats i veckomenyn blir. Båda mellanmålen blir
 * Mellanmål, och såsen hör till lunchen eller middagen.
 */
export const MEAL_SLOT_DIARY_MEAL: Record<MealSlot, DiaryMeal> = {
  frukost: DiaryMeal.frukost,
  mellanmal_1: DiaryMeal.mellanmal,
  lunch: DiaryMeal.lunch,
  lunch_sas: DiaryMeal.lunch,
  mellanmal_2: DiaryMeal.mellanmal,
  middag: DiaryMeal.middag,
  middag_sas: DiaryMeal.middag,
  kvallsmat: DiaryMeal.kvallsmat,
};

export const FOOD_LOG_UNIT_LABELS: Record<FoodLogUnit, string> = {
  portion: "portioner",
  g: "g",
};

/** Vad näringsvärdena på en post gäller per: "per portion" eller "per 100 g". */
export const FOOD_LOG_BASE_LABELS: Record<FoodLogUnit, string> = {
  portion: "per portion",
  g: "per 100 g",
};

// ─── Samtycke ────────────────────────────────────────────────────────────────

/**
 * Versionen av samtyckestexten. Höj den när texten ändras i sak – då frågar
 * appen igen innan något mer loggas. Sparas på FoodDiary.
 */
export const FOOD_DIARY_CONSENT_VERSION = 1;

/** Det användaren samtycker till, i en egen ruta (inte en del av villkoren). */
export const FOOD_DIARY_CONSENT_TEXT =
  "Jag samtycker till att Workeatout sparar vad jag äter och ungefär hur mycket kcal, protein, kolhydrater och fett det blir. Det är hälsouppgifter. Bara jag kan se dem, och jag kan när som helst stänga av matdagboken på Mitt konto. Då raderas allt jag har loggat.";

export const giveConsentSchema = z.object({
  consent: z.literal(true, "Kryssa i rutan för att starta matdagboken"),
  /** Versionen av texten som visades. Är den gammal har texten ändrats. */
  version: z.literal(
    FOOD_DIARY_CONSENT_VERSION,
    "Texten har ändrats. Ladda om sidan och läs den igen.",
  ),
});

/** Stänga av matdagboken. Servern raderar loggen – klienten frågar först. */
export const withdrawConsentSchema = z.object({
  confirm: z.literal(true, "Bekräfta att loggen ska raderas"),
});

// ─── Gränser ─────────────────────────────────────────────────────────────────

/** Antal portioner av ett recept eller en egen post. Kolumnen: Decimal(6, 1). */
export const PORTIONS_MAX = 20;
/** Gram av ett livsmedel eller en vara. */
export const GRAMS_MAX = 5000;
/** Kcal per portion i en egen post. */
export const KCAL_PER_PORTION_MAX = 5000;
/** Kcal per 100 g. Rent fett är ca 900. */
export const KCAL_PER_100_G_MAX = 1000;
/** Protein, kolhydrater eller fett i gram, per portion eller per 100 g. */
export const MACRO_PER_BASE_MAX = 500;
/** Ett eget dagsmål. Samma gränser som CHECK-villkoret i migreringen. */
export const KCAL_GOAL_MIN = 1;
export const KCAL_GOAL_MAX = 10000;
/** Namnet på en egen post eller en vara. */
export const FOOD_LOG_NAME_MAX = 120;
/** Hur många poster som kan tas bort (eller ångras) på en gång. */
export const FOOD_LOG_BATCH_MAX = 50;

// ─── Fält ────────────────────────────────────────────────────────────────────

/**
 * Ett tal från ett formulär ("1,5") eller från kod (1.5), med högst en
 * decimal, större än 0 och högst `max`.
 */
function positiveNumber(label: string, max: number) {
  return z.coerce
    .string()
    .trim()
    .transform((value) => value.replace(",", "."))
    .pipe(
      z
        .string()
        .regex(/^\d+(\.\d)?$/, `Skriv ${label} som ett tal, t.ex. 1,5`)
        .transform(Number)
        .refine(
          (value) => value > 0,
          `${capitalize(label)} måste vara mer än 0`,
        )
        .refine(
          (value) => value <= max,
          `${capitalize(label)} får vara högst ${max.toLocaleString("sv-SE")}`,
        ),
    );
}

/** Som positiveNumber, men 0 är tillåtet och tomt blir 0 (t.ex. 0 g fett). */
function nutrientNumber(label: string, max: number) {
  return z.preprocess(
    (value) =>
      value === undefined || (typeof value === "string" && value.trim() === "")
        ? "0"
        : value,
    z.coerce
      .string()
      .trim()
      .transform((value) => value.replace(",", "."))
      .pipe(
        z
          .string()
          .regex(/^\d+(\.\d)?$/, `Skriv ${label} som ett tal, t.ex. 3,5`)
          .transform(Number)
          .refine(
            (value) => value <= max,
            `${capitalize(label)} får vara högst ${max.toLocaleString("sv-SE")}`,
          ),
      ),
  );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** En dag som "2026-11-17". Att den inte ligger för långt bort: isLoggableDate. */
export const dateKeySchema = z
  .string("Välj ett datum")
  .refine(isValidDateKey, "Välj ett datum");

export const diaryMealSchema = z.enum(DiaryMeal, "Välj en måltid");

export const portionsSchema = positiveNumber("antal portioner", PORTIONS_MAX);
export const gramsSchema = positiveNumber("mängden", GRAMS_MAX);

const entryId = z.string().min(1, "Posten finns inte längre");

// ─── Actions ─────────────────────────────────────────────────────────────────

/** Ett eget dagsmål i kcal, eller null (inget mål). */
export const setKcalGoalSchema = z.object({
  kcalGoal: z.preprocess(
    (value) =>
      value === undefined || (typeof value === "string" && value.trim() === "")
        ? null
        : value,
    z.coerce
      .number("Skriv målet som ett heltal, t.ex. 1800")
      .int("Skriv målet som ett heltal, t.ex. 1800")
      .min(KCAL_GOAL_MIN, "Målet måste vara mer än 0")
      .max(
        KCAL_GOAL_MAX,
        `Målet får vara högst ${KCAL_GOAL_MAX.toLocaleString("sv-SE")} kcal`,
      )
      .nullable(),
  ),
});

/**
 * **Jag åt det här** på en måltid i veckomenyn. Servern hämtar receptet via
 * menyns rad – och kontrollerar att raden är användarens.
 */
export const logMenuEntrySchema = z.object({
  entryId: z.string().min(1, "Måltiden finns inte längre i menyn"),
  date: dateKeySchema,
  portions: portionsSchema,
});

/** **Jag åt allt från Dag 2**: alla måltider den dagen, en portion var. */
export const logMenuDaySchema = z.object({
  day: z.coerce
    .number("Välj en dag")
    .int("Välj en dag")
    .min(PLAN_DAYS_MIN, "Välj en dag")
    .max(PLAN_DAYS_MAX, "Välj en dag"),
  date: dateKeySchema,
});

/** Ett livsmedel från Livsmedelsverket. Näringsvärdena läser servern själv. */
export const logFoodSchema = z.object({
  foodId: z.coerce.number().int().positive("Livsmedlet finns inte"),
  date: dateKeySchema,
  meal: diaryMealSchema,
  grams: gramsSchema,
});

/** En streckkod: bara siffror (mellanslag tas bort) och rätt kontrollsiffra. */
export const barcodeSchema = z
  .string("Skriv in streckkoden")
  .transform(normalizeBarcode)
  .refine(
    isValidBarcode,
    "Det ser inte ut som en streckkod. Kontrollera siffrorna.",
  );

export const lookupBarcodeSchema = z.object({ barcode: barcodeSchema });

/**
 * En vara som användaren har skannat eller skrivit in själv. Värdena kommer
 * från användaren (som kan ha rättat Open Food Facts), per 100 g eller per
 * portion. Med streckkod blir källan `barcode`, annars `manual`.
 */
export const logCustomFoodSchema = z
  .object({
    barcode: barcodeSchema.optional(),
    name: z
      .string("Skriv vad du åt")
      .trim()
      .min(1, "Skriv vad du åt")
      .max(FOOD_LOG_NAME_MAX, `Högst ${FOOD_LOG_NAME_MAX} tecken`),
    date: dateKeySchema,
    meal: diaryMealSchema,
    unit: z.enum(FoodLogUnit, "Välj gram eller portioner"),
    amount: positiveNumber("mängden", GRAMS_MAX),
    kcal: nutrientNumber("kcal", KCAL_PER_PORTION_MAX),
    protein: nutrientNumber("protein", MACRO_PER_BASE_MAX),
    carbs: nutrientNumber("kolhydrater", MACRO_PER_BASE_MAX),
    fat: nutrientNumber("fett", MACRO_PER_BASE_MAX),
  })
  .superRefine((input, ctx) => {
    if (input.unit === FoodLogUnit.portion && input.amount > PORTIONS_MAX) {
      ctx.addIssue({
        code: "custom",
        path: ["amount"],
        message: `Högst ${PORTIONS_MAX} portioner`,
      });
    }
    if (input.unit === FoodLogUnit.g && input.kcal > KCAL_PER_100_G_MAX) {
      ctx.addIssue({
        code: "custom",
        path: ["kcal"],
        message: `Högst ${KCAL_PER_100_G_MAX} kcal per 100 g`,
      });
    }
    if (
      input.unit === FoodLogUnit.g &&
      input.protein + input.carbs + input.fat > 100
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["fat"],
        message:
          "Protein, kolhydrater och fett kan inte bli mer än 100 g per 100 g",
      });
    }
  });

/** Högst så många rader från ett foto (#61). Gäller också Geminis svar. */
export const AI_FOOD_ROWS_MAX = 10;

/**
 * En rad från fotot (#61) som användaren har granskat och kanske ändrat.
 * Värdena gäller hela mängden (inte per 100 g) – servern räknar om dem.
 */
export const aiFoodRowSchema = z
  .object({
    name: z
      .string("Skriv vad det är")
      .trim()
      .min(1, "Skriv vad det är")
      .max(FOOD_LOG_NAME_MAX, `Högst ${FOOD_LOG_NAME_MAX} tecken`),
    grams: gramsSchema,
    kcal: nutrientNumber("kcal", KCAL_PER_PORTION_MAX),
    protein: nutrientNumber("protein", MACRO_PER_BASE_MAX),
    carbs: nutrientNumber("kolhydrater", MACRO_PER_BASE_MAX),
    fat: nutrientNumber("fett", MACRO_PER_BASE_MAX),
  })
  .superRefine((row, ctx) => {
    if (row.kcal > (row.grams * KCAL_PER_100_G_MAX) / 100) {
      ctx.addIssue({
        code: "custom",
        path: ["kcal"],
        message: `${row.name}: högst ${KCAL_PER_100_G_MAX} kcal per 100 g`,
      });
    }
    if (row.protein + row.carbs + row.fat > row.grams) {
      ctx.addIssue({
        code: "custom",
        path: ["fat"],
        message: `${row.name}: protein, kolhydrater och fett kan inte väga mer än ${row.grams} g`,
      });
    }
  });

/** **Logga** efter fotot: raderna som är ikryssade, på en måltid och dag. */
export const logAiFoodsSchema = z.object({
  date: dateKeySchema,
  meal: diaryMealSchema,
  rows: z
    .array(aiFoodRowSchema)
    .min(1, "Kryssa i minst en rad att logga")
    .max(AI_FOOD_ROWS_MAX, "För många rader"),
});

export type AiFoodRow = z.infer<typeof aiFoodRowSchema>;
export type LogAiFoodsInput = z.infer<typeof logAiFoodsSchema>;

export type LogCustomFoodInput = z.infer<typeof logCustomFoodSchema>;

/** Ändra mängden på en post, i postens enhet (portioner eller gram). */
export const updateFoodLogAmountSchema = z.object({
  entryId,
  amount: positiveNumber("mängden", GRAMS_MAX),
});

/** Ta bort poster – en, eller alla som just loggades (Ångra i notisen). */
export const deleteFoodLogEntriesSchema = z.object({
  entryIds: z
    .array(entryId)
    .min(1, "Välj något att ta bort")
    .max(FOOD_LOG_BATCH_MAX, "För många poster på en gång"),
});

// ─── Sökning ─────────────────────────────────────────────────────────────────

export const FOOD_SEARCH_MIN = 2;
export const FOOD_SEARCH_MAX = 60;
/** Hur många träffar som visas. */
export const FOOD_SEARCH_LIMIT = 30;

/** Sökningen från adressen (`?sok=`). För kort, för lång eller saknas → "". */
export const foodSearchSchema = z
  .string()
  .trim()
  .min(FOOD_SEARCH_MIN)
  .max(FOOD_SEARCH_MAX)
  .catch("");

/** Datum från adressen (`?datum=`). Saknas eller ogiltigt → undefined. */
export const dateParamSchema = dateKeySchema.optional().catch(undefined);

/** Måltid från adressen (`?maltid=`). Saknas eller ogiltig → undefined. */
export const mealParamSchema = diaryMealSchema.optional().catch(undefined);

// ─── Fel ─────────────────────────────────────────────────────────────────────

/** Fel som användaren kan åtgärda. */
export const FOOD_LOG_ERRORS = {
  noConsent:
    "Matdagboken är inte startad. Gå till Matdagbok och ge ditt samtycke först.",
  dateOutOfRange: "Välj ett datum som inte ligger i framtiden",
  menuEntryNotFound: "Måltiden finns inte längre i menyn. Ladda om sidan.",
  menuDayEmpty: "Dagen har inga recept i menyn",
  foodNotFound: "Livsmedlet finns inte längre. Sök igen.",
  entryNotFound: "Posten finns inte längre. Ladda om sidan.",
  wrongUnitAmount: `Högst ${PORTIONS_MAX} portioner`,
} as const;

export type FoodLogError = keyof typeof FOOD_LOG_ERRORS;

/** Källorna, för exporten. */
export const FOOD_LOG_SOURCE_LABELS: Record<FoodLogSource, string> = {
  menu: "Veckomenyn",
  food: "Livsmedelsverket",
  barcode: "Streckkod",
  manual: "Egen",
  ai: "Foto (AI-uppskattning)",
};
