import { Plus } from "lucide-react";

import { ExerciseDialog } from "@/components/training-plan/exercise-dialog";
import { RemoveExerciseButton } from "@/components/training-plan/remove-exercise-button";
import {
  formatTrainingExercise,
  type TrainingDayView,
} from "@/lib/rules/training-plan";
import { dayLabel } from "@/lib/schemas/meal-plan";
import { EXERCISES_PER_DAY_MAX } from "@/lib/schemas/training-plan";
import type { TrainingPlanEntry } from "@/lib/services/training-plan";

type TrainingPlanDayProps = {
  day: TrainingDayView<TrainingPlanEntry>;
  dayCount: number;
};

/**
 * En dag i träningsschemat: momenten i ordning och **Lägg till moment**.
 * Tryck på ett moment för att ändra det. En tom dag är en vilodag.
 */
export function TrainingPlanDay({ day, dayCount }: TrainingPlanDayProps) {
  const name = dayLabel(day.day);
  const headingId = `traningsdag-${day.day}-rubrik`;
  const full = day.exercises.length >= EXERCISES_PER_DAY_MAX;

  return (
    <section
      id={`traningsdag-${day.day}`}
      aria-labelledby={headingId}
      className="scroll-mt-24 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5"
    >
      <h2 id={headingId} className="font-heading text-lg font-semibold">
        {name}
        {day.title && (
          <span className="font-normal text-muted-foreground">
            {" "}
            · {day.title}
          </span>
        )}
      </h2>

      {day.exercises.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">
          Vilodag. Lägg till ett moment om du vill träna.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-divider">
          {day.exercises.map((exercise) => {
            const amount = formatTrainingExercise(exercise);
            return (
              <li key={exercise.id} className="flex items-center gap-1 py-1">
                <ExerciseDialog
                  day={day.day}
                  dayCount={dayCount}
                  entry={exercise}
                  triggerLabel={`Ändra ${exercise.name}, ${amount}`}
                  triggerClassName="flex min-h-14 min-w-0 flex-1 flex-col items-start justify-center rounded-md px-1 py-2 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="flex w-full items-baseline justify-between gap-3">
                    <span className="font-medium">{exercise.name}</span>
                    <span className="shrink-0 font-heading text-sm font-semibold text-primary tabular-nums">
                      {amount}
                    </span>
                  </span>
                  {exercise.note && (
                    <span className="mt-0.5 text-sm text-muted-foreground">
                      {exercise.note}
                    </span>
                  )}
                </ExerciseDialog>
                <RemoveExerciseButton
                  entryId={exercise.id}
                  label={`Ta bort ${exercise.name} från ${name.toLowerCase()}`}
                />
              </li>
            );
          })}
        </ul>
      )}

      {full ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Dagen är full ({EXERCISES_PER_DAY_MAX} moment).
        </p>
      ) : (
        <ExerciseDialog
          day={day.day}
          dayCount={dayCount}
          triggerLabel={`Lägg till moment på ${name.toLowerCase()}`}
          triggerClassName="mt-3 inline-flex h-11 items-center gap-2 rounded-md border border-border-strong px-4 text-sm font-medium transition-colors hover:border-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Plus aria-hidden className="size-4" />
          Lägg till moment
        </ExerciseDialog>
      )}
    </section>
  );
}
