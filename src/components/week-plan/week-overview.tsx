import { CalendarDays, ShoppingCart } from "lucide-react";
import Link from "next/link";

import { DayCountPicker } from "@/components/week-plan/day-count-picker";
import { StartOverButton } from "@/components/week-plan/start-over-button";
import { WeekDayCard } from "@/components/week-plan/week-day";
import { WeekTabs } from "@/components/week-plan/week-tabs";
import { ROUTES } from "@/lib/routes";
import { buildWeekDays } from "@/lib/rules/week-plan";
import { PLAN_DAYS_DEFAULT, dayLabel } from "@/lib/schemas/meal-plan";
import { PORTION_LEVEL_LABELS, PortionLevel } from "@/lib/schemas/portion";
import type { WeekPlan } from "@/lib/services/week-plan";

type WeekOverviewProps = {
  /** null = inget tillagt än. Menyn skapas när första receptet läggs till. */
  plan: WeekPlan | null;
  /** Idag om matdagboken är startad (Jag åt det här), annars null. */
  diaryToday: string | null;
};

/**
 * /vecka: menyns dagar (Dag 1, Dag 2 …) med alla måltider. Dagarna är inte
 * knutna till veckodagar eller datum. I mobilen en lista som scrollar, med
 * genvägar till varje dag överst.
 */
export function WeekOverview({ plan, diaryToday }: WeekOverviewProps) {
  const dayCount = plan?.dayCount ?? PLAN_DAYS_DEFAULT;
  const entries = plan?.entries ?? [];
  const portionLevel = plan?.portionLevel ?? PortionLevel.standard;
  const days = buildWeekDays(entries, dayCount);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-4 py-4 sm:gap-6 sm:py-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <CalendarDays aria-hidden className="size-9 shrink-0 text-primary" />
          Min vecka
        </h1>
        <div className="flex gap-2">
          <Link
            href={ROUTES.shoppingList}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:flex-none"
          >
            <ShoppingCart aria-hidden className="size-4" />
            Inköpslista
          </Link>
          {plan && <StartOverButton hasEntries={entries.length > 0} />}
        </div>
      </header>

      <WeekTabs active="kost" />

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:contents">
        <DayCountPicker dayCount={dayCount} entries={entries} />

        <p className="text-sm text-muted-foreground sm:-mt-3">
          Portionsstorlek: {PORTION_LEVEL_LABELS[portionLevel]}.{" "}
          <Link
            href={ROUTES.account}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Ändra på Mitt konto
          </Link>
        </p>

        {entries.length === 0 && (
          <p className="text-sm text-muted-foreground sm:text-base">
            Menyn är tom. Tryck på <strong>Lägg till</strong> på en måltid,
            eller välj <strong>Lägg i veckan</strong> på ett recept.
          </p>
        )}

        {days.length > 1 && (
          <nav aria-label="Menyns dagar">
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1 sm:grid-cols-7 sm:gap-1.5">
              {days.map(({ day }) => (
                <li key={day}>
                  <a
                    href={`#dag-${day}`}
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
      </div>

      {/* Här kommer kcal-sammanställningen (#33). */}

      <div className="flex flex-col gap-3 sm:gap-4">
        {days.map((day) => (
          <WeekDayCard key={day.day} day={day} diaryToday={diaryToday} />
        ))}
      </div>
    </main>
  );
}
