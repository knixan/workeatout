import type { Metadata } from "next";

import { RecipesOverview } from "@/components/recipes/recipes-overview";
import { mealFilterSchema } from "@/lib/schemas/recipe";
import { listPublishedRecipes } from "@/lib/services/recipes";

export const metadata: Metadata = {
  title: "Recept – Workeatout",
  description:
    "Näringsrika recept till frukost, mellanmål, lunch, middag och kvällsmat – med ungefärliga kcal per portion.",
};

export default async function RecipesPage({
  searchParams,
}: PageProps<"/recept">) {
  // ?maltid= från startsidan eller filtret. Okänt värde = alla recept.
  const { maltid } = await searchParams;
  const meal = mealFilterSchema.parse(maltid);

  const recipes = await listPublishedRecipes(meal);

  return <RecipesOverview recipes={recipes} meal={meal} />;
}
