import type { Metadata } from "next";

import { RecipesOverview } from "@/components/recipes/recipes-overview";
import { weekTargetSchema } from "@/lib/schemas/meal-plan";
import { mealFilterSchema } from "@/lib/schemas/recipe";
import { getPortionLevelFor } from "@/lib/services/portion";
import { getDayKcalSpan, listPublishedRecipes } from "@/lib/services/recipes";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Recept – Workeatout",
  // ?maltid= är samma lista filtrerad – en adress för sökmotorn.
  alternates: { canonical: "/recept" },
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

  // Inloggad: kcal efter medlemmens portionsstorlek (#69).
  const session = await getSession();
  const portionLevel = await getPortionLevelFor(session?.user.id);

  // Guiden (med dagens kcal-spann) visas bara när man inte väljer till veckan.
  // Den beskriver recepten som de är sparade (standard).
  const [recipes, daySpan] = await Promise.all([
    listPublishedRecipes(meal, portionLevel),
    target ? null : getDayKcalSpan(),
  ]);

  return (
    <RecipesOverview
      recipes={recipes}
      meal={meal}
      target={target}
      daySpan={daySpan}
      signedIn={session !== null}
    />
  );
}
