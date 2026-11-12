import "server-only";
import { cache } from "react";

import { prisma } from "@/lib/prisma";
import { PortionLevel } from "@/lib/schemas/portion";

// Medlemmens portionsnivå (#69). Sparas på menyn (MealPlan), som raderas med
// kontot. Bara nivån – inget om kön, vikt eller mål. Visas bara för
// medlemmen själv och loggas inte.

/**
 * Användarens portionsnivå, eller standard om hen inte valt någon (eller inte
 * har någon meny än). En läsning skapar aldrig menyn. `cache`: flera
 * komponenter i samma rendering frågar bara en gång.
 */
export const getPortionLevel = cache(
  async (userId: string): Promise<PortionLevel> => {
    const plan = await prisma.mealPlan.findUnique({
      where: { userId },
      select: { portionLevel: true },
    });
    return plan?.portionLevel ?? PortionLevel.standard;
  },
);

/** Portionsnivå för inloggade, standard för utloggade. */
export async function getPortionLevelFor(
  userId: string | null | undefined,
): Promise<PortionLevel> {
  return userId ? getPortionLevel(userId) : PortionLevel.standard;
}

/** Sparar nivån. Menyn skapas om den inte finns, som när antal dagar väljs. */
export async function setPortionLevel(
  userId: string,
  portionLevel: PortionLevel,
): Promise<void> {
  await prisma.mealPlan.upsert({
    where: { userId },
    create: { userId, portionLevel },
    update: { portionLevel },
  });
}
