import { Footprints } from "lucide-react";

import type { TrainingDay } from "@/lib/schemas/training-programs";

type TrainingDayCardProps = {
  day: TrainingDay;
};

/** Ett pass: övningarna med set och tips, och gåbandet efteråt (som v1). */
export function TrainingDayCard({ day }: TrainingDayCardProps) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-md">
      <h3 className="font-heading text-xl leading-snug font-semibold text-highlight">
        {day.title}
      </h3>

      <ul className="mt-3 divide-y divide-border">
        {day.exercises.map((exercise) => (
          <li key={exercise.name} className="py-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium">{exercise.name}</span>
              <span className="shrink-0 font-heading text-sm font-semibold text-primary">
                {exercise.sets}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {exercise.note}
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-3 flex items-start gap-2 rounded-lg bg-surface-2 p-3 text-sm">
        <Footprints
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-secondary"
        />
        <span>
          <span className="font-semibold">Gåband:</span> {day.treadmill}
        </span>
      </p>
    </article>
  );
}
