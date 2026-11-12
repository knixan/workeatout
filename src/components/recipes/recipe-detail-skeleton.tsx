import { LoadingStatus } from "@/components/layout/loading-status";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Laddningsvyn för /recept/<slug> som egen sida (delad länk). Behövs för att
 * annars skulle listans skelett från /recept/loading.tsx visas här.
 */
export function RecipeDetailSkeleton() {
  return (
    <main
      aria-busy="true"
      className="mx-auto w-full max-w-2xl flex-1 px-4 py-8"
    >
      <LoadingStatus label="Laddar receptet" />
      <Skeleton className="h-10 w-40" />
      <div className="mt-2 flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-md sm:p-6">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="aspect-4/3 w-full rounded-xl" />
        <Skeleton className="h-4 w-1/2" />
        {Array.from({ length: 6 }, (_, row) => (
          <Skeleton key={row} className="h-4 w-full" />
        ))}
      </div>
    </main>
  );
}
