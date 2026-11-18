import { CalendarDays, ClipboardList } from "lucide-react";
import Link from "next/link";

import { ClearTrainingPlanButton } from "@/components/training-plan/clear-training-plan-button";
import { TrainingDayCountPicker } from "@/components/training-plan/training-day-count-picker";
import { TrainingPlanDay } from "@/components/training-plan/training-plan-day";
import { WeekTabs } from "@/components/week-plan/week-tabs";
import { ROUTES } from "@/lib/routes";
import { buildTrainingDays } from "@/lib/rules/training-plan";
import { dayLabel } from "@/lib/schemas/meal-plan";
import { TRAINING_PLAN_DAYS_DEFAULT } from "@/lib/schemas/training-plan";
import type { TrainingPlanView } from "@/lib/services/training-plan";

type TrainingPlanOverviewProps = {
  /** null = inget tillagt än. Schemat skapas när första momentet läggs till. */
  plan: TrainingPlanView | null;
};

/**
 * Min vecka, fliken Träning: medlemmens eget schema (Dag 1, Dag 2 …). Ett
 * färdigt program från Träningsprogram kopieras in och går sedan att ändra.
 */
export function TrainingPlanOverview({ plan }: TrainingPlanOverviewProps) {
  const dayCount = plan?.dayCount ?? TRAINING_PLAN_DAYS_DEFAULT;
  const exercises = plan?.exercises ?? [];
  const days = buildTrainingDays(exercises, dayCount, plan?.dayTitles);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <CalendarDays aria-hidden className="size-9 shrink-0 text-primary" />
          Min vecka
        </h1>
        <div className="flex gap-2">
          <Link
            href={ROUTES.training}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:flex-none"
          >
            <ClipboardList aria-hidden className="size-4" />
            Träningsprogram
          </Link>
          {exercises.length > 0 && <ClearTrainingPlanButton />}
        </div>
      </header>

      <WeekTabs active="traning" />

      <TrainingDayCountPicker
        dayCount={dayCount}
        exercises={exercises.map(({ id, day, name }) => ({ id, day, name }))}
      />

      {exercises.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border-strong p-4 sm:p-5">
          <p className="font-medium">Ditt träningsschema är tomt.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Välj ett färdigt program och lägg det i veckan, eller lägg till egna
            moment på dagarna nedan: gym, hemmaträning, motion eller sport.
          </p>
          <Link
            href={ROUTES.training}
            className="mt-3 inline-flex h-11 items-center gap-2 rounded-md border border-border-strong px-4 text-sm font-medium transition-colors hover:border-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ClipboardList aria-hidden className="size-4" />
            Välj ett färdigt program
          </Link>
        </div>
      )}

      {days.length > 1 && (
        <nav aria-label="Schemats dagar">
          <ul className="grid grid-cols-7 gap-1.5">
            {days.map(({ day }) => (
              <li key={day}>
                <a
                  href={`#traningsdag-${day}`}
                  className="flex h-11 items-center justify-center rounded-lg border border-border-strong bg-card font-heading text-sm font-medium transition-colors hover:border-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span aria-hidden>{day}</span>
                  <span className="sr-only">{dayLabel(day)}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="flex flex-col gap-4">
        {days.map((day) => (
          <TrainingPlanDay key={day.day} day={day} dayCount={dayCount} />
        ))}
      </div>
    </main>
  );
}
