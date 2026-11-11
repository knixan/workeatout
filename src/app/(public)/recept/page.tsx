import type { Metadata } from "next";

import { RecipesOverview } from "@/components/recipes/recipes-overview";
import { weekTargetSchema } from "@/lib/schemas/meal-plan";
import { mealFilterSchema } from "@/lib/schemas/recipe";
import { getDayKcalSpan, listPublishedRecipes } from "@/lib/services/recipes";

export const metadata: Metadata = {
  title: "Recept – Workeatout",
  description:
    "Näringsrika recept till frukost, mellanmål, lunch, middag och kvällsmat – med ungefärliga kcal per portion.",
};

export default async function RecipesPage({
  searchParams,
}: PageProps<"/recept">) {
  // ?maltid= från startsidan eller filtret. Okänt värde = alla recept.
  // ?dag=&plats= från Lägg till/Byt i veckan – följer med till receptet.
  const { maltid, dag, plats } = await searchParams;
  const meal = mealFilterSchema.parse(maltid);
  const target = weekTargetSchema.parse({ dag, plats });

  // Guiden (med dagens kcal-spann) visas bara när man inte väljer till veckan.
  const [recipes, daySpan] = await Promise.all([
    listPublishedRecipes(meal),
    target ? null : getDayKcalSpan(),
  ]);

  return (
    <RecipesOverview
      recipes={recipes}
      meal={meal}
      target={target}
      daySpan={daySpan}
    />
  );
}
