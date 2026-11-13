import { CalendarDays } from "lucide-react";

import { LoadingStatus } from "@/components/layout/loading-status";
import { Skeleton } from "@/components/ui/skeleton";

/** Hur många dagar och måltider skelettet visar: ungefär en vanlig meny. */
const DAYS = 2;
const MEALS = 4;

/**
 * Laddningsvyn för /vecka: samma ramar som WeekOverview, så att sidan inte
 * hoppar när menyn kommer. Rubriken är riktig text, den vet vi redan.
 */
export function WeekSkeleton() {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8"
    >
      <LoadingStatus label="Laddar din vecka" />
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <CalendarDays aria-hidden className="size-9 shrink-0 text-primary" />
          Min vecka
        </h1>
        <Skeleton className="h-11 w-full sm:w-36" />
      </header>

      <Skeleton className="h-20 w-full rounded-2xl" />

      {Array.from({ length: DAYS }, (_, day) => (
        <div
          key={day}
          className="flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-md sm:p-5"
        >
          <Skeleton className="h-6 w-20" />
          {Array.from({ length: MEALS }, (_, meal) => (
            <div key={meal} className="flex items-center gap-3">
              <Skeleton className="size-14 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </main>
  );
}
