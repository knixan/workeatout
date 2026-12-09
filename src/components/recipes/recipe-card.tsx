import Image from "next/image";
import Link from "next/link";

import { recipeImageSrc } from "@/components/recipes/meal-images";
import { RecipeTags } from "@/components/recipes/recipe-tags";
import { recipePath } from "@/lib/routes";
import { skipImageOptimization } from "@/lib/rules/upload";
import type { WeekTarget } from "@/lib/schemas/meal-plan";
import type { RecipeSummary } from "@/lib/services/recipes";

type RecipeCardProps = {
  recipe: RecipeSummary;
  /** Platsen i veckan man väljer till – följer med till receptet. */
  target?: WeekTarget;
};

/**
 * Ett recept i listan. Öppnas i en dialog ovanpå listan (intercepting route),
 * men adressen blir /recept/<slug> – så att receptet går att dela.
 */
export function RecipeCard({ recipe, target }: RecipeCardProps) {
  const imageSrc = recipeImageSrc(recipe);

  return (
    <Link
      href={recipePath(recipe.slug, target)}
      // Listan ska ligga kvar där man var när dialogen stängs.
      scroll={false}
      // Mobil: liggande kort med liten bild, så att flera recept syns samtidigt.
      // Från sm: bilden överst.
      className="group flex h-full overflow-hidden rounded-2xl bg-card text-card-foreground shadow-md transition-shadow hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:flex-col"
    >
      <div className="relative w-24 shrink-0 overflow-hidden sm:aspect-4/3 sm:w-full">
        <Image
          src={imageSrc}
          // Bilden illustrerar titeln, som står bredvid – ingen alt-text behövs.
          alt=""
          fill
          unoptimized={skipImageOptimization(imageSrc)}
          sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 96px"
          // Förstorad lite: måltidsbilderna har rundade hörn och en kant.
          className="scale-105 object-cover transition-transform duration-300 group-hover:scale-110"
        />
        {/* Från sm: kcal som en flik i kortets övre högra hörn. */}
        <p className="absolute top-0 right-0 hidden rounded-bl-2xl bg-highlight px-3 py-1.5 font-heading text-sm font-semibold text-highlight-foreground sm:block">
          ca {recipe.kcal} kcal
        </p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 sm:gap-3 sm:p-4">
        <RecipeTags
          meal={recipe.meal}
          prepTimeMinutes={recipe.prepTimeMinutes}
        />
        <h2 className="font-heading text-base leading-snug font-semibold wrap-anywhere sm:text-lg">
          {recipe.title}
        </h2>
        {/* Mobil: bilden är för smal för fliken, så kcal står under titeln. */}
        <p className="mt-auto font-heading text-sm font-semibold text-highlight sm:hidden">
          ca {recipe.kcal} kcal
        </p>
      </div>
    </Link>
  );
}
