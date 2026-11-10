import { Check } from "lucide-react";
import Link from "next/link";

import { ROUTES, recipesForMeal } from "@/lib/routes";
import { MEAL_LABELS, MEALS, type Meal } from "@/lib/schemas/recipe";
import { cn } from "@/lib/utils";

type MealFilterProps = {
  /** Vald måltid, eller undefined för alla. */
  selected: Meal | undefined;
};

/**
 * Chips för att välja måltid. Länkar i stället för knappar: filtret hamnar i
 * adressen (/recept?maltid=frukost), fungerar utan JavaScript och kan delas.
 */
export function MealFilter({ selected }: MealFilterProps) {
  const chips = [
    { href: ROUTES.recipes, label: "Alla", active: selected === undefined },
    ...MEALS.map((meal) => ({
      href: recipesForMeal(meal),
      label: MEAL_LABELS[meal],
      active: selected === meal,
    })),
  ];

  return (
    <nav aria-label="Filtrera på måltid">
      <ul className="flex flex-wrap justify-center gap-2">
        {chips.map(({ href, label, active }) => (
          <li key={href}>
            <Link
              href={href}
              scroll={false}
              aria-current={active ? "true" : undefined}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 font-heading text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                active
                  ? "border-secondary bg-secondary text-secondary-foreground hover:bg-secondary-hover"
                  : "border-border-strong bg-card text-secondary hover:border-secondary",
              )}
            >
              {active && <Check aria-hidden className="size-4" />}
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
