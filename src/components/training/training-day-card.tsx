import {
  ArrowRight,
  BicepsFlexed,
  Dumbbell,
  Footprints,
  HeartPulse,
  ListChecks,
  Repeat,
} from "lucide-react";

import type { TrainingDay } from "@/lib/schemas/training-programs";

type TrainingDayCardProps = {
  day: TrainingDay;
};

/** Ikonen i kortets hörn, efter vad passet handlar om. */
function DayIcon({ title }: { title: string }) {
  const t = title.toLowerCase();
  const className = "size-8 text-primary";
  if (t.includes("kondition"))
    return <HeartPulse aria-hidden className={className} />;
  if (t.includes("cirkel")) return <Repeat aria-hidden className={className} />;
  if (t.includes("överkropp"))
    return <BicepsFlexed aria-hidden className={className} />;
  return <Dumbbell aria-hidden className={className} />;
}

/**
 * Ett pass som ett kort: rubrik, antal övningar och gåbandet syns direkt,
 * övningarna fälls ut med "Visa pass". `<details>` fungerar utan JavaScript.
 */
export function TrainingDayCard({ day }: TrainingDayCardProps) {
  return (
    <article className="flex flex-1 flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-md transition-shadow hover:shadow-lg">
      <div className="flex flex-1 items-start gap-4 p-5 pb-0">
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-lg leading-snug font-semibold">
            {day.title}
          </h3>
          <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <ListChecks
                aria-hidden
                className="size-4 shrink-0 text-primary"
              />
              {day.exercises.length} övningar
            </li>
            <li className="flex items-start gap-2">
              <Footprints
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span>{day.treadmill}</span>
            </li>
          </ul>
        </div>
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-surface-3">
          <DayIcon title={day.title} />
        </span>
      </div>

      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-b-2xl px-5 py-4 font-heading text-sm font-semibold text-highlight focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Visa pass</span>
          <span className="hidden group-open:inline">Dölj pass</span>
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-open:rotate-90"
          />
        </summary>

        <ul className="mx-5 mb-5 divide-y divide-border border-t border-border">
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
      </details>
    </article>
  );
}
