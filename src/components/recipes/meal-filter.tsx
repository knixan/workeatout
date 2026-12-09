import { FilterChip } from "@/components/layout/filter-chip";
import { ROUTES, recipesForMeal } from "@/lib/routes";
import { MEAL_LABELS, MEALS, type Meal } from "@/lib/schemas/recipe";

type MealFilterProps = {
  /** Vald måltid, eller undefined för alla. */
  selected: Meal | undefined;
};

/** Chips för att välja måltid (/recept?maltid=frukost). */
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
      <ul className="flex flex-wrap gap-1.5 sm:gap-2">
        {chips.map(({ href, label, active }) => (
          <li key={href}>
            <FilterChip
              href={href}
              active={active}
              className="max-sm:h-11 max-sm:gap-1 max-sm:px-2.5"
            >
              {label}
            </FilterChip>
          </li>
        ))}
      </ul>
    </nav>
  );
}
