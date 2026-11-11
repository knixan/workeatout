import "server-only";

import { prisma } from "@/lib/prisma";

// Siffrorna på adminöversikten. Bara antal – aldrig vem som har vad på sin
// meny (veckomenyer är hälsodata och syns inte för admin).
// Tar inget userId: det är ingen användares data. Anroparen kontrollerar
// att det är en admin (requireAdmin) innan den hämtar siffrorna.

export type AdminOverview = {
  members: { total: number; verified: number };
  recipes: { published: number; unpublished: number };
  /** Menyer där ett recept lagts till eller bytts de senaste ACTIVE_DAYS dagarna. */
  activeMealPlans: number;
};

/** Hur länge en meny räknas som aktiv efter att ett recept lagts till eller bytts. */
export const ACTIVE_DAYS = 7;

export async function getAdminOverview(
  now: Date = new Date(),
): Promise<AdminOverview> {
  const activeSince = new Date(
    now.getTime() - ACTIVE_DAYS * 24 * 60 * 60 * 1000,
  );

  const [
    totalMembers,
    verifiedMembers,
    publishedRecipes,
    unpublishedRecipes,
    activeMealPlans,
  ] = await prisma.$transaction([
    prisma.user.count(),
    prisma.user.count({ where: { emailVerified: true } }),
    prisma.recipe.count({ where: { published: true } }),
    prisma.recipe.count({ where: { published: false } }),
    // Menyn är inte knuten till datum och ligger kvar tills användaren börjar
    // om – så "aktiv" = någon har planerat nyligen. En tom meny räknas inte.
    prisma.mealPlan.count({
      where: { entries: { some: { updatedAt: { gte: activeSince } } } },
    }),
  ]);

  return {
    members: { total: totalMembers, verified: verifiedMembers },
    recipes: { published: publishedRecipes, unpublished: unpublishedRecipes },
    activeMealPlans,
  };
}
