import {
  Apple,
  ArrowRight,
  Moon,
  Sun,
  Utensils,
  type LucideIcon,
} from "lucide-react";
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
  kvallsmat: "Lätta och näringsrika måltider.",
};

/** Ikonen i måltidens etikett. */
const MEAL_ICONS: Record<MainMeal, LucideIcon> = {
  frukost: Sun,
  mellanmal: Apple,
  lunch_middag: Utensils,
  kvallsmat: Moon,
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
        icon={Utensils}
        title="Hälsosamma recept"
        subtitle="Näringsrika och goda måltider för hela dagen"
      />
      <ul className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {MAIN_MEALS.map((meal) => {
          const image = MEAL_IMAGES[meal];
          const Icon = MEAL_ICONS[meal];
          return (
            <li key={meal} className="flex">
              <Link
                href={recipesForMeal(meal)}
                className="group flex flex-1 flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-md transition-shadow hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                <div className="relative aspect-4/3 w-full overflow-hidden">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 1024px) 270px, (min-width: 420px) 50vw, 100vw"
                    // Förstorad lite: bilderna har rundade hörn och en kant.
                    className="scale-105 object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <div className="flex flex-1 flex-col items-start gap-3 p-4 sm:p-5">
                  <h3 className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1 font-heading text-sm font-medium text-primary-foreground">
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {MEAL_LABELS[meal]}
                  </h3>
                  <div className="flex w-full flex-1 items-center gap-3">
                    <p className="flex-1 font-heading text-sm leading-snug font-medium">
                      {MEAL_DESCRIPTIONS[meal]}
                    </p>
                    <span
                      aria-hidden
                      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border-strong text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                    >
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
