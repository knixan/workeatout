import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RecipeDetailPage } from "@/components/recipes/recipe-detail-page";
import { formatPrepTime } from "@/lib/rules/recipe-format";
import { MEAL_LABELS } from "@/lib/schemas/recipe";
import { getPublishedRecipe } from "@/lib/services/recipes";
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
}: PageProps<"/recept/[slug]">) {
  const { slug } = await params;
  const [recipe, session] = await Promise.all([
    getPublishedRecipe(slug),
    getSession(),
  ]);
  if (!recipe) {
    notFound();
  }

  return <RecipeDetailPage recipe={recipe} signedIn={session !== null} />;
}
