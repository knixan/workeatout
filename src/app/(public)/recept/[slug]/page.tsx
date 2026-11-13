import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RecipeDetailPage } from "@/components/recipes/recipe-detail-page";
import { RecipeJsonLd } from "@/components/recipes/recipe-json-ld";
import { env } from "@/lib/env";
import { recipePath } from "@/lib/routes";
import { absoluteUrl, recipeDescription } from "@/lib/rules/seo";
import { weekTargetSchema } from "@/lib/schemas/meal-plan";
import { PortionLevel } from "@/lib/schemas/portion";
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
  const title = `${recipe.title} – Workeatout`;
  const description = recipeDescription(recipe);
  return {
    title,
    description,
    // ?dag=&plats= (Lägg i veckan) är samma recept – sökmotorn ska se en adress.
    alternates: { canonical: recipePath(recipe.slug) },
    openGraph: {
      title,
      description,
      type: "article",
      locale: "sv_SE",
      siteName: "Workeatout!",
      ...(recipe.imageUrl
        ? { images: [{ url: recipe.imageUrl, alt: recipe.title }] }
        : {}),
    },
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
  // Sökmotorn får alltid standardportionen – samma anrop som metadatan (cache).
  const standardRecipe = await getPublishedRecipe(slug);
  const recipe =
    portionLevel === PortionLevel.standard
      ? standardRecipe
      : await getPublishedRecipe(slug, portionLevel);
  if (!recipe || !standardRecipe) {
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
    <>
      <RecipeJsonLd
        recipe={standardRecipe}
        url={absoluteUrl(recipePath(recipe.slug), env.BETTER_AUTH_URL)}
      />
      <RecipeDetailPage
        recipe={recipe}
        addToWeek={addToWeek}
        portionLevel={portionLevel}
      />
    </>
  );
}
