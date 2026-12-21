// "Ladda ner mina uppgifter" (#43, GDPR art. 15 och 20): allt vi har sparat
// om användaren, som en JSON-fil som går att läsa och flytta. Regeln gör om
// det servicen läst (getAccountExport) till filens innehåll. Varje fält i
// filen väljs här uttryckligen – det som inte står här kommer aldrig med,
// även om servicen skulle läsa mer (lösenordshash, sessionstoken, interna id).
// Ny användardata → lägg till den här, i servicen och i integritetspolicyn.

import { dateToDateKey } from "@/lib/rules/diary-date";
import { foodLogNutrition, roundNutrition } from "@/lib/rules/food-log";
import {
  DIARY_MEALS,
  DIARY_MEAL_LABELS,
  FOOD_LOG_SOURCE_LABELS,
  FOOD_LOG_UNIT_LABELS,
  type DiaryMeal,
  type FoodLogSource,
  type FoodLogUnit,
} from "@/lib/schemas/food-log";
import { UNIT_LABELS, type Unit } from "@/lib/schemas/ingredient";
import { formatTrainingExercise } from "@/lib/rules/training-plan";
import {
  TRAINING_EXERCISE_KIND_LABELS,
  type TrainingExerciseValues,
} from "@/lib/schemas/training-plan";
import { PORTION_LEVEL_LABELS, type PortionLevel } from "@/lib/schemas/portion";
import {
  SOCIAL_PROVIDER_LABELS,
  SOCIAL_PROVIDERS,
  type SocialProvider,
} from "@/lib/schemas/social-providers";
import {
  MEAL_SLOTS,
  MEAL_SLOT_LABELS,
  dayLabel,
  type MealSlot,
} from "@/lib/schemas/meal-plan";

/** Höjs när filens format ändras, så att den som läser filen vet vad den får. */
export const ACCOUNT_EXPORT_VERSION = 6;

/** Det servicen läser ur databasen. */
export type AccountExportSource = {
  user: {
    name: string;
    email: string;
    emailVerified: boolean;
    createdAt: Date;
  };
  /** Inloggningssätten (#89): bara vilken tjänst och när, aldrig hash eller tokens. */
  accounts: { providerId: string; createdAt: Date }[];
  sessions: {
    createdAt: Date;
    updatedAt: Date;
    expiresAt: Date;
    ipAddress: string | null;
    userAgent: string | null;
  }[];
  mealPlan: {
    dayCount: number;
    portionLevel: PortionLevel;
    createdAt: Date;
    updatedAt: Date;
    entries: {
      day: number;
      slot: MealSlot;
      recipe: { title: string; kcal: number };
    }[];
    itemStates: {
      picked: boolean;
      atHome: boolean;
      /** Decimal som text, t.ex. "1.5". */
      customAmount: string | null;
      /** Mängden när raden bockades av, som text. */
      doneAmount: string | null;
      ingredient: { name: string; unit: Unit };
    }[];
  } | null;
  /** Matdagboken (#38), eller null om användaren inte har gett samtycke. */
  foodDiary: {
    consentedAt: Date;
    consentVersion: number;
    kcalGoal: number | null;
    /** Samtycket till foto (#61), eller null. */
    aiConsentedAt: Date | null;
    aiConsentVersion: number | null;
    entries: {
      /** Midnatt UTC (@db.Date). */
      date: Date;
      meal: DiaryMeal;
      name: string;
      source: FoodLogSource;
      amount: number;
      unit: FoodLogUnit;
      kcalPerBase: number;
      proteinPerBase: number;
      carbsPerBase: number;
      fatPerBase: number;
      createdAt: Date;
    }[];
  } | null;
  /**
   * Den egna Gemini-nyckeln (#61), eller null. Aldrig själva nyckeln eller
   * det krypterade värdet – bara att den finns.
   */
  geminiCredential: {
    lastFour: string;
    createdAt: Date;
    validatedAt: Date | null;
  } | null;
  /** Träningsschemat (#73), eller null om användaren inte har lagt till något. */
  trainingPlan: {
    dayCount: number;
    dayTitles: string[];
    createdAt: Date;
    updatedAt: Date;
    exercises: (Omit<TrainingExerciseValues, "exerciseId"> & {
      day: number;
      position: number;
    })[];
  } | null;
};

/** Filens innehåll. Nycklarna är på svenska – filen ska gå att läsa. */
export type AccountExport = {
  tjanst: "Workeatout";
  version: typeof ACCOUNT_EXPORT_VERSION;
  exporterad: string;
  konto: {
    namn: string;
    epost: string;
    epostBekraftad: boolean;
    registrerad: string;
  };
  inloggningssatt: { satt: string; tillagt: string }[];
  inloggningar: {
    inloggad: string;
    senastAnvand: string;
    gallerTill: string;
    ipAdress: string | null;
    webblasare: string | null;
  }[];
  veckomeny: {
    antalDagar: number;
    portionsstorlek: string;
    skapad: string;
    andrad: string;
    dagar: {
      dag: string;
      maltider: { maltid: string; recept: string; kcalCa: number }[];
    }[];
  } | null;
  inkopslistansVal: {
    ingrediens: string;
    enhet: string;
    plockad: boolean;
    harHemma: boolean;
    egenMangd: string | null;
    /** Mängden som visades när varan bockades av. */
    mangdNarDenBockadesAv: string | null;
  }[];
  matdagbok: {
    samtycke: string;
    samtyckesversion: number;
    dagsmalKcal: number | null;
    /** Samtycket till att foto skickas till Google, eller null. */
    samtyckeFoto: string | null;
    samtyckesversionFoto: number | null;
    poster: {
      datum: string;
      maltid: string;
      vad: string;
      kalla: string;
      mangd: number;
      enhet: string;
      kcalCa: number;
      proteinGramCa: number;
      kolhydraterGramCa: number;
      fettGramCa: number;
      loggad: string;
    }[];
  } | null;
  geminiNyckel: {
    /** Bara de fyra sista tecknen. Själva nyckeln lämnas aldrig ut. */
    slutarPa: string;
    sparad: string;
    kontrollerad: string | null;
  } | null;
  traningsschema: {
    antalDagar: number;
    skapad: string;
    andrad: string;
    dagar: {
      dag: string;
      rubrik: string | null;
      moment: {
        namn: string;
        typ: string;
        upplagg: string;
        anteckning: string | null;
      }[];
    }[];
  } | null;
};

/** "E-post och lösenord", "Google" eller "Facebook". */
function signInMethodLabel(providerId: string): string {
  if (providerId === "credential") {
    return "E-post och lösenord";
  }
  return (SOCIAL_PROVIDERS as readonly string[]).includes(providerId)
    ? SOCIAL_PROVIDER_LABELS[providerId as SocialProvider]
    : providerId;
}

/** Filens innehåll, med dagarna och måltiderna i samma ordning som i appen. */
export function buildAccountExport(
  source: AccountExportSource,
  exportedAt: Date,
): AccountExport {
  const {
    user,
    accounts,
    sessions,
    mealPlan,
    foodDiary,
    geminiCredential,
    trainingPlan,
  } = source;

  return {
    tjanst: "Workeatout",
    version: ACCOUNT_EXPORT_VERSION,
    exporterad: exportedAt.toISOString(),
    konto: {
      namn: user.name,
      epost: user.email,
      epostBekraftad: user.emailVerified,
      registrerad: user.createdAt.toISOString(),
    },
    inloggningssatt: [...accounts]
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((account) => ({
        satt: signInMethodLabel(account.providerId),
        tillagt: account.createdAt.toISOString(),
      })),
    inloggningar: [...sessions]
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((session) => ({
        inloggad: session.createdAt.toISOString(),
        senastAnvand: session.updatedAt.toISOString(),
        gallerTill: session.expiresAt.toISOString(),
        ipAdress: session.ipAddress,
        webblasare: session.userAgent,
      })),
    veckomeny: mealPlan && {
      antalDagar: mealPlan.dayCount,
      portionsstorlek: PORTION_LEVEL_LABELS[mealPlan.portionLevel],
      skapad: mealPlan.createdAt.toISOString(),
      andrad: mealPlan.updatedAt.toISOString(),
      dagar: Array.from({ length: mealPlan.dayCount }, (_, index) => {
        const day = index + 1;
        return {
          dag: dayLabel(day),
          maltider: mealPlan.entries
            .filter((entry) => entry.day === day)
            .sort(
              (a, b) => MEAL_SLOTS.indexOf(a.slot) - MEAL_SLOTS.indexOf(b.slot),
            )
            .map((entry) => ({
              maltid: MEAL_SLOT_LABELS[entry.slot],
              recept: entry.recipe.title,
              kcalCa: entry.recipe.kcal,
            })),
        };
      }),
    },
    inkopslistansVal: (mealPlan?.itemStates ?? [])
      .map((state) => ({
        ingrediens: state.ingredient.name,
        enhet: UNIT_LABELS[state.ingredient.unit],
        plockad: state.picked,
        harHemma: state.atHome,
        egenMangd: state.customAmount,
        mangdNarDenBockadesAv: state.doneAmount,
      }))
      .sort((a, b) => a.ingrediens.localeCompare(b.ingrediens, "sv")),
    matdagbok: foodDiary && {
      samtycke: foodDiary.consentedAt.toISOString(),
      samtyckesversion: foodDiary.consentVersion,
      dagsmalKcal: foodDiary.kcalGoal,
      samtyckeFoto: foodDiary.aiConsentedAt?.toISOString() ?? null,
      samtyckesversionFoto: foodDiary.aiConsentVersion,
      // Dag för dag, måltiderna i dagens ordning och sedan som de loggades.
      poster: [...foodDiary.entries]
        .sort(
          (a, b) =>
            a.date.getTime() - b.date.getTime() ||
            DIARY_MEALS.indexOf(a.meal) - DIARY_MEALS.indexOf(b.meal) ||
            a.createdAt.getTime() - b.createdAt.getTime(),
        )
        .map((entry) => {
          const nutrition = roundNutrition(foodLogNutrition(entry));
          return {
            datum: dateToDateKey(entry.date),
            maltid: DIARY_MEAL_LABELS[entry.meal],
            vad: entry.name,
            kalla: FOOD_LOG_SOURCE_LABELS[entry.source],
            mangd: entry.amount,
            enhet: FOOD_LOG_UNIT_LABELS[entry.unit],
            kcalCa: nutrition.kcal,
            proteinGramCa: nutrition.protein,
            kolhydraterGramCa: nutrition.carbs,
            fettGramCa: nutrition.fat,
            loggad: entry.createdAt.toISOString(),
          };
        }),
    },
    geminiNyckel: geminiCredential && {
      slutarPa: geminiCredential.lastFour,
      sparad: geminiCredential.createdAt.toISOString(),
      kontrollerad: geminiCredential.validatedAt?.toISOString() ?? null,
    },
    traningsschema: trainingPlan && {
      antalDagar: trainingPlan.dayCount,
      skapad: trainingPlan.createdAt.toISOString(),
      andrad: trainingPlan.updatedAt.toISOString(),
      dagar: Array.from({ length: trainingPlan.dayCount }, (_, index) => {
        const day = index + 1;
        return {
          dag: dayLabel(day),
          rubrik: trainingPlan.dayTitles[index] || null,
          moment: trainingPlan.exercises
            .filter((exercise) => exercise.day === day)
            .sort((a, b) => a.position - b.position)
            .map((exercise) => ({
              namn: exercise.name,
              typ: TRAINING_EXERCISE_KIND_LABELS[exercise.kind],
              upplagg: formatTrainingExercise(exercise),
              anteckning: exercise.note,
            })),
        };
      }),
    },
  };
}

/** "workeatout-mina-uppgifter-2026-11-12.json" (datum i UTC). */
export function accountExportFileName(exportedAt: Date): string {
  return `workeatout-mina-uppgifter-${exportedAt.toISOString().slice(0, 10)}.json`;
}
