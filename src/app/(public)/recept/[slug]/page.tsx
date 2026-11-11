import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RecipeDetailPage } from "@/components/recipes/recipe-detail-page";
import { formatPrepTime } from "@/lib/rules/recipe-format";
import { weekTargetSchema } from "@/lib/schemas/meal-plan";
import { MEAL_LABELS } from "@/lib/schemas/recipe";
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
  const [recipe, session] = await Promise.all([
    getPublishedRecipe(slug),
    getSession(),
  ]);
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

  return <RecipeDetailPage recipe={recipe} addToWeek={addToWeek} />;
}
