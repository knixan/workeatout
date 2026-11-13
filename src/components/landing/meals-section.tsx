import { Salad } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/landing/section-heading";
import { MEAL_IMAGES } from "@/components/recipes/meal-images";
import { recipesForMeal } from "@/lib/routes";
import { MEAL_LABELS, MEALS, type Meal } from "@/lib/schemas/recipe";

/**
 * Måltiderna som får ett kort. Kalla såser är tillbehör till lunch och middag
 * och har inget eget kort – de finns som flik på receptsidan.
 */
type MainMeal = Exclude<Meal, "kall_sas">;
const MAIN_MEALS = MEALS.filter(
  (meal): meal is MainMeal => meal !== "kall_sas",
);

/** Text per måltid (från v1). Namnen kommer från MEAL_LABELS, bilderna från MEAL_IMAGES. */
const MEAL_DESCRIPTIONS: Record<MainMeal, string> = {
  frukost: "Energi för en bra start på dagen.",
  mellanmal: "Smarta mellanmål som håller dig på topp.",
  lunch_middag: "Mättande och balanserade huvudmåltider.",
  kvallsmat: "Lätta och näringsrika måltider för en god natts sömn.",
};

/** "Hälsosamma recept": ett kort per måltid, som leder till recepten. */
export function MealsSection() {
  return (
    <section
      id="maltider"
      aria-labelledby="maltider-rubrik"
      className="scroll-mt-20 px-4 py-12 sm:px-6 lg:scroll-mt-24"
    >
      <SectionHeading
        id="maltider-rubrik"
        icon={Salad}
        title="Hälsosamma recept"
        subtitle="Näringsrika och goda måltider för hela dagen"
      />
      <ul className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {MAIN_MEALS.map((meal) => {
          const image = MEAL_IMAGES[meal];
          return (
            <li key={meal}>
              <Link
                href={recipesForMeal(meal)}
                className="group relative block aspect-square overflow-hidden rounded-2xl shadow-md transition-shadow hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 270px, 50vw"
                  // Förstorad lite: bilderna har rundade hörn och en kant.
                  className="scale-105 object-cover transition-transform duration-300 group-hover:scale-110"
                />
                {/* Mörk platta i båda lägena, så att texten alltid syns. */}
                <div className="absolute inset-x-0 bottom-[8%] bg-nav/80 px-3 py-2 text-nav-foreground sm:px-4 sm:py-3">
                  <h3 className="font-heading text-base font-medium uppercase sm:text-xl lg:text-2xl">
                    {MEAL_LABELS[meal]}
                  </h3>
                  {/* Mobil: korten är för smala för texten, namnet räcker. */}
                  <p className="mt-1 hidden text-xs font-medium sm:block">
                    {MEAL_DESCRIPTIONS[meal]}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
