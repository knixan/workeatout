import "server-only";

import { prisma } from "@/lib/prisma";
import {
  buildAccountExport,
  type AccountExport,
} from "@/lib/rules/account-export";

// "Ladda ner mina uppgifter" (#43). En fråga, hittad på userId från sessionen,
// med uttrycklig select: bara det filen visar. Aldrig lösenordshash (account),
// sessionstoken, roll/spärr eller interna id. Innehållet är hälsorelaterat –
// det loggas aldrig.

/** Allt vi har sparat om användaren, eller null om kontot inte finns. */
export async function getAccountExport(
  userId: string,
  exportedAt: Date = new Date(),
): Promise<AccountExport | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      emailVerified: true,
      createdAt: true,
      // Bara vilken tjänst och när, aldrig lösenordshash eller tokens.
      accounts: { select: { providerId: true, createdAt: true } },
      sessions: {
        select: {
          createdAt: true,
          updatedAt: true,
          expiresAt: true,
          ipAddress: true,
          userAgent: true,
        },
      },
      mealPlan: {
        select: {
          dayCount: true,
          portionLevel: true,
          createdAt: true,
          updatedAt: true,
          entries: {
            select: {
              day: true,
              slot: true,
              recipe: { select: { title: true, kcal: true } },
            },
          },
          itemStates: {
            select: {
              picked: true,
              atHome: true,
              customAmount: true,
              doneAmount: true,
              ingredient: { select: { name: true, unit: true } },
            },
          },
        },
      },
      foodDiary: {
        select: {
          consentedAt: true,
          consentVersion: true,
          kcalGoal: true,
          aiConsentedAt: true,
          aiConsentVersion: true,
          entries: {
            select: {
              date: true,
              meal: true,
              name: true,
              source: true,
              amount: true,
              unit: true,
              kcalPerBase: true,
              proteinPerBase: true,
              carbsPerBase: true,
              fatPerBase: true,
              createdAt: true,
            },
          },
        },
      },
      // Bara att nyckeln finns – aldrig ciphertext, iv eller authTag.
      geminiCredential: {
        select: { lastFour: true, createdAt: true, validatedAt: true },
      },
      trainingPlan: {
        select: {
          dayCount: true,
          dayTitles: true,
          createdAt: true,
          updatedAt: true,
          exercises: {
            select: {
              day: true,
              position: true,
              name: true,
              note: true,
              kind: true,
              sets: true,
              reps: true,
              repsMax: true,
              durationSeconds: true,
              durationMaxSeconds: true,
              distanceMeters: true,
              perSide: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    return null;
  }

  const {
    accounts,
    sessions,
    mealPlan,
    foodDiary,
    geminiCredential,
    trainingPlan,
    ...account
  } = user;
  return buildAccountExport(
    {
      user: account,
      accounts,
      sessions,
      mealPlan: mealPlan && {
        ...mealPlan,
        itemStates: mealPlan.itemStates.map((state) => ({
          ...state,
          customAmount:
            state.customAmount === null ? null : state.customAmount.toString(),
          doneAmount:
            state.doneAmount === null ? null : state.doneAmount.toString(),
        })),
      },
      foodDiary: foodDiary && {
        ...foodDiary,
        entries: foodDiary.entries.map((entry) => ({
          ...entry,
          amount: entry.amount.toNumber(),
        })),
      },
      geminiCredential,
      trainingPlan,
    },
    exportedAt,
  );
}
