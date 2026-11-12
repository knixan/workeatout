import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RecipeDetailPage } from "@/components/recipes/recipe-detail-page";
import { formatPrepTime } from "@/lib/rules/recipe-format";
import { weekTargetSchema } from "@/lib/schemas/meal-plan";
import { MEAL_LABELS } from "@/lib/schemas/recipe";
import { getPortionLevelFor } from "@/lib/services/portion";
import { getPublishedRecipe } from "@/lib/services/recipes";
import { getWeekSlots } from "@/lib/services/week-plan";
import { getSession } from "@/lib/session";

// Receptet som egen sida: en delad länk eller en omladdning. Från listan
// fångas samma adress upp av @modal/(.)[slug] och visas i en dialog.

export async function generateMetadata({
  params,
}: PageProps<"/recept/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await getPublishedRecipe(slug);
  if (!recipe) {
    return {};
  }
  return {
    title: `${recipe.title} – Workeatout`,
    description: `${MEAL_LABELS[recipe.meal]} · ca ${recipe.kcal} kcal · ${formatPrepTime(recipe.prepTimeMinutes)}`,
  };
}

export default async function RecipePage({
  params,
  searchParams,
}: PageProps<"/recept/[slug]">) {
  const [{ slug }, { dag, plats }] = await Promise.all([params, searchParams]);
  // Inloggad: mängder och kcal efter medlemmens portionsstorlek (#69).
  const session = await getSession();
  const portionLevel = await getPortionLevelFor(session?.user.id);
  const recipe = await getPublishedRecipe(slug, portionLevel);
  if (!recipe) {
    notFound();
  }

  // Inloggad: vad som redan ligger i menyn, och platsen man kom från i veckan.
  const addToWeek = session
    ? {
        week: await getWeekSlots(session.user.id),
        target: weekTargetSchema.parse({ dag, plats }),
      }
    : null;

  return (
    <RecipeDetailPage
      recipe={recipe}
      addToWeek={addToWeek}
      portionLevel={portionLevel}
    />
  );
}
