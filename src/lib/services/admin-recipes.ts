import "server-only";

import { prisma } from "@/lib/prisma";
import { MEALS, type Meal } from "@/lib/schemas/recipe";

// Recepten i admin – alla, även opublicerade. Recept är gemensamt innehåll,
// inte användardata – därför tar funktionerna inget userId. Anroparen
// kontrollerar att det är en admin (requireAdmin) innan den läser.

export type AdminRecipe = {
  id: string;
  title: string;
  meal: Meal;
  published: boolean;
  imageUrl: string | null;
};

const byTitle = new Intl.Collator("sv-SE").compare;

/** Alla recept, i dagens ordning (frukost först) och sedan på titel. */
export async function listAdminRecipes(): Promise<AdminRecipe[]> {
  const recipes = await prisma.recipe.findMany({
    select: {
      id: true,
      title: true,
      meal: true,
      published: true,
      image: { select: { url: true } },
    },
  });

  return recipes
    .map(({ image, ...recipe }) => ({
      ...recipe,
      imageUrl: image?.url ?? null,
    }))
    .sort(
      (a, b) =>
        MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal) ||
        byTitle(a.title, b.title),
    );
}
