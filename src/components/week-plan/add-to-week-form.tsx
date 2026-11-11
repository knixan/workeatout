"use client";

import { CalendarPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { addToWeekButtonClass } from "@/components/recipes/add-to-week-class";
import { Button } from "@/components/ui/button";
import { addRecipeToWeek } from "@/lib/actions/week-plan";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";
import {
  entriesToReplace,
  initialAddToWeekChoice,
} from "@/lib/rules/week-plan";
import {
  MEAL_SLOT_LABELS,
  addToWeekSchema,
  dayLabel,
  slotsForMeal,
  type MealSlot,
  type WeekTarget,
} from "@/lib/schemas/meal-plan";
import type { Meal } from "@/lib/schemas/recipe";
import type { WeekSlots } from "@/lib/services/week-plan";
import { cn } from "@/lib/utils";

/** Ett val (dag eller måltid) som ett stort chip – inputen är dold men får fokus. */
const chipClass =
  "flex h-11 cursor-pointer items-center justify-center rounded-lg border border-border-strong bg-card font-heading text-sm font-medium transition-colors select-none hover:border-secondary has-checked:border-secondary has-checked:bg-secondary has-checked:text-secondary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background";

type AddToWeekFormProps = {
  recipe: { id: string; meal: Meal };
  week: WeekSlots;
  /** Platsen man kom från i veckan – då är den förvald och formuläret öppet. */
  target?: WeekTarget;
};

/**
 * **Lägg i veckan** på receptet: knappen fäller ut ett formulär med måltid
 * (bara platserna receptet passar på) och en eller flera dagar. Ligger det
 * redan ett recept där sägs det innan – det byts ut.
 */
export function AddToWeekForm({ recipe, week, target }: AddToWeekFormProps) {
  const router = useRouter();
  const id = useId();
  const initial = initialAddToWeekChoice(recipe.meal, week.dayCount, target);
  const [open, setOpen] = useState(initial.days.length > 0);
  const [slot, setSlot] = useState<MealSlot>(initial.slot);
  const [days, setDays] = useState<number[]>(initial.days);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const slots = slotsForMeal(recipe.meal);
  const toReplace = entriesToReplace(week.entries, {
    recipeId: recipe.id,
    slot,
    days,
  });

  function toggleDay(day: number, checked: boolean) {
    setError(null);
    setDays((current) =>
      checked ? [...current, day] : current.filter((d) => d !== day),
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = addToWeekSchema.safeParse({
      recipeId: recipe.id,
      slot,
      days,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    startTransition(async () => {
      const result = await addRecipeToWeek(parsed.data);
      notifyResult(result);
      if (!result.ok) {
        return;
      }
      setOpen(false);
      setDays([]);
      // Kom man från en plats i veckan går man tillbaka dit.
      if (target) {
        router.push(ROUTES.week);
      }
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        className={addToWeekButtonClass}
        onClick={() => setOpen(true)}
      >
        <CalendarPlus aria-hidden className="size-5" />
        Lägg i veckan
      </button>
    );
  }

  const errorId = `${id}-fel`;

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Lägg i veckan"
      className="flex flex-col gap-5 rounded-xl border border-border-strong p-4"
    >
      {slots.length > 1 ? (
        <fieldset>
          <legend className="mb-2 font-heading text-sm font-semibold">
            Måltid
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {slots.map((option) => (
              <label key={option} className={chipClass}>
                <input
                  type="radio"
                  name={`${id}-plats`}
                  value={option}
                  checked={slot === option}
                  onChange={() => setSlot(option)}
                  className="sr-only"
                />
                {MEAL_SLOT_LABELS[option]}
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <p className="font-heading text-sm font-semibold">
          Måltid: {MEAL_SLOT_LABELS[slot]}
        </p>
      )}

      <fieldset aria-describedby={error ? errorId : undefined}>
        <legend className="mb-2 font-heading text-sm font-semibold">
          Dagar
        </legend>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: week.dayCount }, (_, index) => index + 1).map(
            (day) => (
              <label key={day} className={cn(chipClass, "px-0")}>
                <input
                  type="checkbox"
                  value={day}
                  checked={days.includes(day)}
                  onChange={(event) => toggleDay(day, event.target.checked)}
                  className="sr-only"
                />
                <span aria-hidden>{dayLabel(day).slice(0, 3)}</span>
                <span className="sr-only">{dayLabel(day)}</span>
              </label>
            ),
          )}
        </div>
        {error && (
          <p
            id={errorId}
            role="alert"
            className="mt-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}
      </fieldset>

      {toReplace.length > 0 && (
        <div className="text-sm">
          <p className="font-medium">Det här byts ut:</p>
          <ul className="mt-1 list-disc pl-5 text-muted-foreground">
            {toReplace.map((entry) => (
              <li key={entry.day}>
                {dayLabel(entry.day)}: {entry.title}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending || undefined}
          className={addToWeekButtonClass}
        >
          <CalendarPlus aria-hidden className="size-5" />
          {pending ? "Lägger till …" : "Lägg i veckan"}
        </button>
        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          className="h-11 text-sm"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
        >
          Avbryt
        </Button>
      </div>
    </form>
  );
}
