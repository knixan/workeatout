"use client";

import { useState, useTransition } from "react";

import { SelectField } from "@/components/forms/select-field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { setTrainingDayCount } from "@/lib/actions/training-plan";
import { notifyResult } from "@/lib/notify";
import { exercisesOutsideDays } from "@/lib/rules/training-plan";
import {
  PLAN_DAYS_MAX,
  PLAN_DAYS_MIN,
  dayCountSchema,
  dayLabel,
} from "@/lib/schemas/meal-plan";

type TrainingDayCountPickerProps = {
  dayCount: number;
  exercises: { id: string; day: number; name: string }[];
};

const OPTIONS = Array.from(
  { length: PLAN_DAYS_MAX - PLAN_DAYS_MIN + 1 },
  (_, index) => {
    const days = PLAN_DAYS_MIN + index;
    return {
      value: String(days),
      label: days === 1 ? "1 dag" : `${days} dagar`,
    };
  },
);

/**
 * Hur många dagar schemat har. Ligger det moment på dagar som försvinner
 * frågar den först, eftersom de tas bort.
 */
export function TrainingDayCountPicker({
  dayCount,
  exercises,
}: TrainingDayCountPickerProps) {
  const [pending, startTransition] = useTransition();
  /** Valet som väntar på bekräftelse, eller null. */
  const [confirm, setConfirm] = useState<number | null>(null);

  const toRemove =
    confirm === null ? [] : exercisesOutsideDays(exercises, confirm);

  function save(next: number) {
    startTransition(async () => {
      const result = await setTrainingDayCount({ dayCount: next });
      notifyResult(result);
      if (result.ok) {
        setConfirm(null);
      }
    });
  }

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const parsed = dayCountSchema.safeParse(event.target.value);
    if (!parsed.success || parsed.data === dayCount) {
      return;
    }
    if (exercisesOutsideDays(exercises, parsed.data).length > 0) {
      setConfirm(parsed.data);
    } else {
      save(parsed.data);
    }
  }

  return (
    <>
      <SelectField
        name="trainingDayCount"
        label="Hur många dagar vill du planera träning för?"
        description="Dagarna är inte knutna till veckodagar. En tom dag är en vilodag."
        options={OPTIONS}
        // Visar det som är sparat, och ändras när servern har svarat.
        value={String(dayCount)}
        onChange={handleChange}
        disabled={pending}
      />

      <AlertDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open && !pending) {
            setConfirm(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base">
              Ta bort momenten på dagarna som försvinner?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Med {confirm} {confirm === 1 ? "dag" : "dagar"} tas de här
              momenten bort ur schemat:
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ul className="list-disc pl-5 text-sm">
            {toRemove.map((exercise) => (
              <li key={exercise.id}>
                {dayLabel(exercise.day)}: {exercise.name}
              </li>
            ))}
          </ul>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending} className="h-11 text-sm">
              Avbryt
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              className="h-11 text-sm"
              onClick={() => confirm !== null && save(confirm)}
            >
              Ta bort och ändra
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
