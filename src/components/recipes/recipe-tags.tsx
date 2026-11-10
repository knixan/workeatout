import { Clock } from "lucide-react";

import { formatPrepTime } from "@/lib/rules/recipe-format";
import { MEAL_LABELS, type Meal } from "@/lib/schemas/recipe";
import { cn } from "@/lib/utils";

type RecipeTagsProps = {
  meal: Meal;
  prepTimeMinutes: number;
  className?: string;
};

/** Chipsen på ett recept: FRUKOST · 10 min. */
export function RecipeTags({
  meal,
  prepTimeMinutes,
  className,
}: RecipeTagsProps) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      <li className="rounded-full bg-secondary px-2.5 py-0.5 font-heading text-xs font-semibold tracking-wide text-secondary-foreground uppercase">
        {MEAL_LABELS[meal]}
      </li>
      <li className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-2.5 py-0.5 text-xs font-medium text-foreground">
        <Clock aria-hidden className="size-3.5" />
        <span className="sr-only">Tid:</span>
        {formatPrepTime(prepTimeMinutes)}
      </li>
    </ul>
  );
}
