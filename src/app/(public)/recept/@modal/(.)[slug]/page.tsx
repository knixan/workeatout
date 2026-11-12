import { notFound } from "next/navigation";

import { RecipeDetails } from "@/components/recipes/recipe-details";
import { RecipeDialog } from "@/components/recipes/recipe-dialog";
import { weekTargetSchema } from "@/lib/schemas/meal-plan";
import { getPortionLevelFor } from "@/lib/services/portion";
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
    <RecipeDialog title={recipe.title}>
      <RecipeDetails
        recipe={recipe}
        addToWeek={addToWeek}
        portionLevel={portionLevel}
        headingLevel="h3"
      />
    </RecipeDialog>
  );
}
