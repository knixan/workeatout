import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  NotebookPen,
  Plus,
} from "lucide-react";
import Link from "next/link";

import { FoodLogEntryRow } from "@/components/food-log/food-log-entry-row";
import { KcalGoalForm } from "@/components/food-log/kcal-goal-form";
import { MacroBar } from "@/components/food-log/macro-bar";
import { diaryAddPath, diaryPath, ROUTES } from "@/lib/routes";
import {
  addDays,
  diaryDateLabel,
  DIARY_DAYS_BACK,
} from "@/lib/rules/diary-date";
import { formatKcal, kcalGoalText, type DiaryDay } from "@/lib/rules/food-log";
import { DIARY_MEAL_LABELS } from "@/lib/schemas/food-log";
import type { FoodLogEntry } from "@/lib/services/food-log";
import { cn } from "@/lib/utils";

type DiaryOverviewProps = {
  /** Dagen som visas, "2026-11-17". */
  date: string;
  /** Idag i svensk tid. */
  today: string;
  day: DiaryDay<FoodLogEntry>;
  kcalGoal: number | null;
};

const navLinkClass =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-border-strong bg-card transition-colors hover:border-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/**
 * /dagbok: dagens loggade poster per måltid, summan och ev. ett eget mål.
 * Bläddra bakåt och framåt (inte förbi idag). Mobil först: en kolumn.
 */
export function DiaryOverview({
  date,
  today,
  day,
  kcalGoal,
}: DiaryOverviewProps) {
  const label = diaryDateLabel(date, today);
  const previous = addDays(date, -1);
  const next = addDays(date, 1);
  const canGoBack = previous >= addDays(today, -DIARY_DAYS_BACK);
  const canGoForward = next <= today;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
        <NotebookPen aria-hidden className="size-9 shrink-0 text-primary" />
        Matdagbok
      </h1>

      <nav
        aria-label="Välj dag"
        className="flex items-center justify-between gap-2"
      >
        {canGoBack ? (
          <Link href={diaryPath(previous, today)} className={navLinkClass}>
            <ChevronLeft aria-hidden className="size-5" />
            <span className="sr-only">Dagen före</span>
          </Link>
        ) : (
          <span className="size-11" />
        )}
        <div className="flex flex-col items-center text-center">
          <p
            className="font-heading text-lg font-semibold first-letter:uppercase"
            aria-live="polite"
          >
            {label}
          </p>
          {date !== today && (
            <Link
              href={ROUTES.diary}
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Till idag
            </Link>
          )}
        </div>
        {canGoForward ? (
          <Link href={diaryPath(next, today)} className={navLinkClass}>
            <ChevronRight aria-hidden className="size-5" />
            <span className="sr-only">Dagen efter</span>
          </Link>
        ) : (
          <span className="size-11" />
        )}
      </nav>

      <section
        aria-label="Summa för dagen"
        className="flex flex-col gap-2 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5"
      >
        <p className="font-heading text-3xl font-semibold tabular-nums">
          {formatKcal(day.total.kcal)}
        </p>
        <div className="mt-1">
          <MacroBar total={day.total} kcalGoal={kcalGoal} />
        </div>
        {kcalGoal !== null && (
          <p className="text-sm tabular-nums">
            {kcalGoalText(day.total.kcal, kcalGoal)}
          </p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          Alla värden är ungefärliga.
        </p>
      </section>

      <Link
        href={ROUTES.week}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-border-strong bg-card px-4 text-sm font-medium transition-colors hover:border-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <CalendarDays aria-hidden className="size-4" />
        Logga från veckomenyn
      </Link>

      <div className="flex flex-col gap-4">
        {day.meals.map(({ meal, entries, total }) => {
          const headingId = `maltid-${meal}`;
          return (
            <section
              key={meal}
              aria-labelledby={headingId}
              className="rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id={headingId}
                  className="font-heading text-lg font-semibold"
                >
                  {DIARY_MEAL_LABELS[meal]}
                </h2>
                {entries.length > 0 && (
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {formatKcal(total.kcal)}
                  </p>
                )}
              </div>
              {entries.length > 0 && (
                <ul className="mt-2 divide-y divide-divider">
                  {entries.map((entry) => (
                    <FoodLogEntryRow key={entry.id} entry={entry} />
                  ))}
                </ul>
              )}
              <Link
                href={diaryAddPath({ date, meal })}
                aria-label={`Lägg till på ${DIARY_MEAL_LABELS[meal].toLowerCase()}`}
                className={cn(
                  "group mt-2 inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-medium text-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                )}
              >
                <Plus aria-hidden className="size-4" />
                Lägg till
              </Link>
            </section>
          );
        })}
      </div>

      <section className="flex flex-col gap-3 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5">
        <h2 className="font-heading text-lg font-semibold">Eget dagsmål</h2>
        <p className="text-sm text-muted-foreground">
          Frivilligt. Skriv in ett mål i kcal om du vill se hur dagen ligger mot
          det. Appen föreslår inget mål.
        </p>
        <KcalGoalForm kcalGoal={kcalGoal} />
      </section>
    </main>
  );
}
