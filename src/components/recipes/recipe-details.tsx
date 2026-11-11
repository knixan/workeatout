import Image from "next/image";

import {
  AddToWeekButton,
  type AddToWeekContext,
} from "@/components/recipes/add-to-week-button";
import { NutritionFacts } from "@/components/recipes/nutrition-facts";
import { RecipeTags } from "@/components/recipes/recipe-tags";
import { formatIngredientLine } from "@/lib/rules/recipe-format";
import type { RecipeDetail } from "@/lib/services/recipes";

type RecipeDetailsProps = {
  recipe: RecipeDetail;
  /** Lägg i veckan: menyn för inloggade, null för utloggade. */
  addToWeek: AddToWeekContext | null;
  /** h2 på den egna sidan (under h1), h3 i dialogen (under dialogens h2). */
  headingLevel: "h2" | "h3";
};

/**
 * Allt om ett recept utom titeln: bild, näringsvärden, ingredienser och
 * Gör så här. Samma innehåll i dialogen och på /recept/<slug>.
 */
export function RecipeDetails({
  recipe,
  addToWeek,
  headingLevel: Heading,
}: RecipeDetailsProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Bara receptets egen bild – måltidens bild visar en annan rätt och
          vore missvisande så här stort. */}
      {recipe.imageUrl && (
        <div className="relative aspect-video overflow-hidden rounded-xl">
          <Image
            src={recipe.imageUrl}
            alt=""
            fill
            sizes="(min-width: 640px) 640px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <RecipeTags meal={recipe.meal} prepTimeMinutes={recipe.prepTimeMinutes} />

      <NutritionFacts
        kcal={recipe.kcal}
        protein={recipe.protein}
        carbs={recipe.carbs}
        fat={recipe.fat}
      />

      <AddToWeekButton recipe={recipe} context={addToWeek} />

      <section>
        <Heading className="font-heading text-lg font-semibold text-primary">
          Ingredienser
        </Heading>
        <p className="text-sm text-muted-foreground">1 portion</p>
        <ul className="mt-3 divide-y divide-divider">
          {recipe.ingredients.map((row) => {
            const line = formatIngredientLine(row);
            return (
              <li key={row.name} className="flex gap-3 py-2 text-base">
                <span className="w-20 shrink-0 text-right font-medium tabular-nums">
                  {line.amount}
                </span>
                <span>
                  {line.name}
                  {line.detail && (
                    <span className="text-muted-foreground">
                      {" "}
                      ({line.detail})
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <Heading className="font-heading text-lg font-semibold text-primary">
          Gör så här
        </Heading>
        <p className="mt-2 text-base leading-relaxed whitespace-pre-line">
          {recipe.instructions}
        </p>
      </section>
    </div>
  );
}
