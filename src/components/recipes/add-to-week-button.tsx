import Link from "next/link";

import { addToWeekButtonClass } from "@/components/recipes/add-to-week-class";
import { AddToWeekForm } from "@/components/week-plan/add-to-week-form";
import { ROUTES } from "@/lib/routes";
import type { WeekTarget } from "@/lib/schemas/meal-plan";
import type { Meal } from "@/lib/schemas/recipe";
import type { WeekSlots } from "@/lib/services/week-plan";

/** Inloggad: vad som redan ligger i menyn, och ev. platsen man kom från i veckan. */
export type AddToWeekContext = {
  week: WeekSlots;
  target?: WeekTarget;
};

type AddToWeekButtonProps = {
  recipe: { id: string; meal: Meal };
  /** null = utloggad. */
  context: AddToWeekContext | null;
};

/** **Lägg i veckan** för inloggade, annars en väg till att bli medlem. */
export function AddToWeekButton({ recipe, context }: AddToWeekButtonProps) {
  if (context) {
    return (
      <AddToWeekForm
        recipe={recipe}
        week={context.week}
        target={context.target}
      />
    );
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <Link href={ROUTES.signUp} className={addToWeekButtonClass}>
        Bli medlem och planera veckan
      </Link>
      <p className="text-center text-sm text-muted-foreground sm:text-left">
        Redan medlem?{" "}
        <Link
          href={ROUTES.signIn}
          className="font-medium text-primary underline underline-offset-4"
        >
          Logga in
        </Link>
      </p>
    </div>
  );
}
