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

function DayFacts({ day }: TrainingDayCardProps) {
  return (
    <ul className="space-y-1.5 text-sm text-muted-foreground sm:mt-3">
      <li className="flex items-center gap-2">
        <ListChecks aria-hidden className="size-4 shrink-0 text-primary" />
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
  );
}

/** I mobilen fungerar hela passrubriken som en infällbar rad. */
export function TrainingDayCard({ day }: TrainingDayCardProps) {
  return (
    <article className="flex min-w-0 flex-1 flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-md transition-shadow hover:shadow-lg">
      <div className="hidden flex-1 items-start gap-4 p-5 pb-0 sm:flex">
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-lg leading-snug font-semibold">
            {day.title}
          </h3>
          <DayFacts day={day} />
        </div>
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-surface-3">
          <DayIcon title={day.title} />
        </span>
      </div>

      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-2xl px-3 py-2 font-heading text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:rounded-t-none sm:px-5 sm:py-4 sm:text-highlight [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1 wrap-anywhere sm:hidden">
            {day.title}
          </span>
          <span className="hidden sm:inline sm:group-open:hidden">
            Visa pass
          </span>
          <span className="hidden sm:group-open:inline">Dölj pass</span>
          <ArrowRight
            aria-hidden
            className="size-4 shrink-0 transition-transform group-open:rotate-90 max-sm:text-muted-foreground"
          />
        </summary>

        <div className="px-3 pb-3 sm:hidden">
          <DayFacts day={day} />
        </div>
        <ul className="mx-3 mb-3 divide-y divide-border border-t border-border sm:mx-5 sm:mb-5">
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
