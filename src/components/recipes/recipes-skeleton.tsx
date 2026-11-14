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
      <header className="mx-auto flex max-w-3xl flex-col gap-2 px-4 pt-8 sm:px-6 lg:pt-10">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <BookOpen aria-hidden className="size-9 shrink-0 text-primary" />
          Recept
        </h1>
        <p className="text-muted-foreground">
          Proteinrika recept med kcal, såser och mer smak
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <Skeleton className="mx-auto mb-8 h-14 max-w-3xl rounded-2xl" />
        <div className="flex flex-wrap justify-center gap-2">
          {Array.from({ length: 5 }, (_, chip) => (
            <Skeleton key={chip} className="h-10 w-24 rounded-full" />
          ))}
        </div>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: CARDS }, (_, card) => (
            <li
              key={card}
              className="flex overflow-hidden rounded-2xl bg-card shadow-md sm:flex-col"
            >
              <Skeleton className="h-28 w-28 shrink-0 rounded-none sm:aspect-4/3 sm:h-auto sm:w-full" />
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
