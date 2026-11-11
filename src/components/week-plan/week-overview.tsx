import { ShoppingCart } from "lucide-react";
import Link from "next/link";

import { NewWeekButton } from "@/components/week-plan/new-week-button";
import { WeekDayCard } from "@/components/week-plan/week-day";
import { ROUTES } from "@/lib/routes";
import {
  addDays,
  formatWeekRange,
  getIsoWeekNumber,
  getWeekStart,
  isPastWeek,
  todayInWeek,
} from "@/lib/rules/week";
import { buildWeekDays } from "@/lib/rules/week-plan";
import { dayLabel } from "@/lib/schemas/meal-plan";
import type { WeekPlan } from "@/lib/services/week-plan";
import { cn } from "@/lib/utils";

type WeekOverviewProps = {
  /** null = inget tillagt än. Menyn skapas när första receptet läggs till. */
  plan: WeekPlan | null;
};

/**
 * /vecka: veckans måltider dag för dag. I mobilen en lista som scrollar, med
 * genvägar till varje dag överst.
 */
export function WeekOverview({ plan }: WeekOverviewProps) {
  const now = new Date();
  const weekStart = plan?.weekStart ?? getWeekStart(now);
  const dayCount = plan?.dayCount ?? 7;
  const entries = plan?.entries ?? [];
  const today = todayInWeek(weekStart, now);
  const pastWeek = isPastWeek(weekStart, now);
  const days = buildWeekDays(entries, dayCount);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Min vecka
          </h1>
          <p className="mt-1 text-muted-foreground">
            Vecka {getIsoWeekNumber(weekStart)} ·{" "}
            {formatWeekRange(weekStart, dayCount)}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={ROUTES.shoppingList}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:flex-none"
          >
            <ShoppingCart aria-hidden className="size-4" />
            Inköpslista
          </Link>
          {plan && <NewWeekButton hasEntries={entries.length > 0} />}
        </div>
      </header>

      {pastWeek && (
        <p
          role="status"
          className="rounded-xl border border-highlight bg-card p-4 text-sm"
        >
          Menyn gäller en vecka som är slut. Tryck på <strong>Ny vecka</strong>{" "}
          när du vill planera den här veckan.
        </p>
      )}

      {entries.length === 0 && (
        <p className="text-muted-foreground">
          Menyn är tom. Tryck på <strong>Lägg till</strong> på en måltid, eller
          välj <strong>Lägg i veckan</strong> på ett recept.
        </p>
      )}

      <nav aria-label="Veckans dagar">
        <ul className="grid grid-cols-7 gap-1.5">
          {days.map(({ day }) => (
            <li key={day}>
              <a
                href={`#dag-${day}`}
                aria-current={day === today ? "date" : undefined}
                className={cn(
                  "flex h-11 items-center justify-center rounded-lg border font-heading text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  day === today
                    ? "border-highlight bg-highlight text-highlight-foreground hover:bg-highlight-hover"
                    : "border-border-strong bg-card hover:border-secondary",
                )}
              >
                <span aria-hidden>{dayLabel(day).slice(0, 3)}</span>
                <span className="sr-only">{dayLabel(day)}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Här kommer veckans kcal-sammanställning (#33). */}

      <div className="flex flex-col gap-4">
        {days.map((day) => (
          <WeekDayCard
            key={day.day}
            day={day}
            date={addDays(weekStart, day.day - 1)}
            isToday={day.day === today}
          />
        ))}
      </div>
    </main>
  );
}
