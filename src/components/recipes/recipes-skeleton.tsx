import { BookOpen } from "lucide-react";

import { LoadingStatus } from "@/components/layout/loading-status";
import { Skeleton } from "@/components/ui/skeleton";

const CARDS = 6;

/**
 * Laddningsvyn för /recept: sidhuvudet med ikon (riktig text), filtret och
 * receptkorten som i RecipesOverview och RecipeCard.
 */
export function RecipesSkeleton() {
  return (
    <main aria-busy="true" className="flex-1">
      <LoadingStatus label="Laddar recepten" />
      <header className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pt-4 sm:px-6 sm:pt-8 lg:pt-10">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <BookOpen aria-hidden className="size-9 shrink-0 text-primary" />
          Recept
        </h1>
        <p className="hidden text-muted-foreground sm:block">
          Proteinrika recept med kcal, såser och mer smak
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-3 pb-6 sm:px-6 sm:py-8 lg:py-10">
        <Skeleton className="mb-2 h-11 w-full rounded-full sm:mx-auto sm:mb-8 sm:h-14 sm:max-w-3xl sm:rounded-2xl" />
        <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:justify-center sm:gap-2">
          {Array.from({ length: 6 }, (_, chip) => (
            <Skeleton
              key={chip}
              className="h-11 rounded-full sm:h-10 sm:w-24"
            />
          ))}
        </div>
        <Skeleton className="mt-3 h-11 w-full rounded-2xl sm:hidden" />

        <ul className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {Array.from({ length: CARDS }, (_, card) => (
            <li
              key={card}
              className="flex overflow-hidden rounded-2xl bg-card shadow-md sm:flex-col"
            >
              <Skeleton className="h-24 w-24 shrink-0 rounded-none sm:aspect-4/3 sm:h-auto sm:w-full" />
              <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-4">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="mt-auto h-4 w-24 sm:hidden" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
