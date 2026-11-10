import { notFound } from "next/navigation";

import { RecipeDetails } from "@/components/recipes/recipe-details";
import { RecipeDialog } from "@/components/recipes/recipe-dialog";
import { getPublishedRecipe } from "@/lib/services/recipes";
import { getSession } from "@/lib/session";

// Fångar upp /recept/<slug> när man klickar på ett kort i listan och visar
// receptet i en dialog ovanpå. Adressen blir ändå /recept/<slug>.

export default async function RecipeModalPage({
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

  return (
    <RecipeDialog title={recipe.title}>
      <RecipeDetails
        recipe={recipe}
        signedIn={session !== null}
        headingLevel="h3"
      />
    </RecipeDialog>
  );
}
