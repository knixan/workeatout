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
import { setDayCount } from "@/lib/actions/week-plan";
import { notifyResult } from "@/lib/notify";
import { entriesOutsideDays } from "@/lib/rules/week-plan";
import {
  MEAL_SLOT_LABELS,
  PLAN_DAYS_MAX,
  PLAN_DAYS_MIN,
  dayCountSchema,
  dayLabel,
  type MealSlot,
} from "@/lib/schemas/meal-plan";

type DayCountPickerProps = {
  dayCount: number;
  entries: { day: number; slot: MealSlot; recipe: { title: string } }[];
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
 * Hur många dagar man planerar och handlar för. Ligger det recept på dagar
 * som försvinner frågar den först – de tas bort.
 */
export function DayCountPicker({ dayCount, entries }: DayCountPickerProps) {
  const [pending, startTransition] = useTransition();
  /** Valet som väntar på bekräftelse, eller null. */
  const [confirm, setConfirm] = useState<number | null>(null);

  const toRemove = confirm === null ? [] : entriesOutsideDays(entries, confirm);

  function save(next: number) {
    startTransition(async () => {
      const result = await setDayCount({ dayCount: next });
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
    if (entriesOutsideDays(entries, parsed.data).length > 0) {
      setConfirm(parsed.data);
    } else {
      save(parsed.data);
    }
  }

  return (
    <>
      <SelectField
        name="dayCount"
        label="Hur många dagar vill du handla för?"
        description="Fyll bara i de måltider du vill handla till – tomma måltider kommer inte med i inköpslistan."
        options={OPTIONS}
        // Visar det som är sparat – ändras när servern svarat.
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
              Ta bort recepten på dagarna som försvinner?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Med {confirm} {confirm === 1 ? "dag" : "dagar"} tas de här
              recepten bort ur menyn:
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ul className="list-disc pl-5 text-sm">
            {toRemove.map((entry) => (
              <li key={`${entry.day}:${entry.slot}`}>
                {dayLabel(entry.day)},{" "}
                {MEAL_SLOT_LABELS[entry.slot].toLowerCase()}:{" "}
                {entry.recipe.title}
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
