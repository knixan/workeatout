"use client";

import { useState } from "react";

import { ExerciseForm } from "@/components/training-plan/exercise-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  EMPTY_TRAINING_EXERCISE_FORM,
  exerciseToFormValues,
} from "@/lib/rules/training-plan";
import { dayLabel } from "@/lib/schemas/meal-plan";
import type { TrainingPlanEntry } from "@/lib/services/training-plan";

type ExerciseDialogProps = {
  day: number;
  dayCount: number;
  /** Ändra det här momentet. Utelämnat: lägg till ett nytt. */
  entry?: TrainingPlanEntry;
  /** Klasser för knappen som öppnar dialogen. */
  triggerClassName?: string;
  /** För skärmläsare, när knappens text inte räcker. */
  triggerLabel?: string;
  /** Knappens innehåll. */
  children: React.ReactNode;
};

/**
 * **Lägg till moment** eller ändra ett moment, i en dialog. Formuläret
 * monteras när dialogen öppnas, så att det alltid börjar från det sparade.
 */
export function ExerciseDialog({
  day,
  dayCount,
  entry,
  triggerClassName,
  triggerLabel,
  children,
}: ExerciseDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={triggerClassName} aria-label={triggerLabel}>
        {children}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">
            {entry ? `Ändra ${entry.name}` : "Lägg till moment"}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {entry
              ? "Ändra upplägget, flytta till en annan dag eller skriv en anteckning."
              : `På ${dayLabel(day).toLowerCase()}. Gym, hemmaträning, motion eller sport.`}
          </DialogDescription>
        </DialogHeader>
        <ExerciseForm
          entryId={entry?.id}
          initial={
            entry ? exerciseToFormValues(entry) : EMPTY_TRAINING_EXERCISE_FORM
          }
          day={day}
          dayCount={dayCount}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
