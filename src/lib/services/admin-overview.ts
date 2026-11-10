import "server-only";

import { prisma } from "@/lib/prisma";
import { getWeekStart } from "@/lib/rules/week";

// Siffrorna på adminöversikten. Bara antal – aldrig vem som har vad på sin
// meny (veckomenyer är hälsodata och syns inte för admin).
// Tar inget userId: det är ingen användares data. Anroparen kontrollerar
// att det är en admin (requireAdmin) innan den hämtar siffrorna.

export type AdminOverview = {
  members: { total: number; verified: number };
  recipes: { published: number; unpublished: number };
  /** Veckomenyer för innevarande vecka med minst ett recept. */
  activeMealPlans: number;
};

export async function getAdminOverview(
  now: Date = new Date(),
): Promise<AdminOverview> {
  // Måndagen den här veckan, som UTC-midnatt – samma form som kolumnen (@db.Date).
  const weekStart = new Date(getWeekStart(now));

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
    // En meny från en tidigare vecka ligger kvar tills användaren börjar en
    // ny vecka – den räknas inte som aktiv. Inte heller en tom meny.
    prisma.mealPlan.count({
      where: { weekStart: { gte: weekStart }, entries: { some: {} } },
    }),
  ]);

  return {
    members: { total: totalMembers, verified: verifiedMembers },
    recipes: { published: publishedRecipes, unpublished: unpublishedRecipes },
    activeMealPlans,
  };
}
