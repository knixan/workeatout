import { notFound } from "next/navigation";

import { RecipeDetails } from "@/components/recipes/recipe-details";
import { RecipeDialog } from "@/components/recipes/recipe-dialog";
import { weekTargetSchema } from "@/lib/schemas/meal-plan";
import { getPublishedRecipe } from "@/lib/services/recipes";
import { getWeekSlots } from "@/lib/services/week-plan";
import { getSession } from "@/lib/session";

// Fångar upp /recept/<slug> när man klickar på ett kort i listan och visar
// receptet i en dialog ovanpå. Adressen blir ändå /recept/<slug>.

export default async function RecipeModalPage({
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

  return (
    <RecipeDialog title={recipe.title}>
      <RecipeDetails recipe={recipe} addToWeek={addToWeek} headingLevel="h3" />
    </RecipeDialog>
  );
}
