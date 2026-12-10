import { ShoppingCart } from "lucide-react";

import { LoadingStatus } from "@/components/layout/loading-status";
import { MemberPageHeader } from "@/components/layout/member-page-header";
import { Skeleton } from "@/components/ui/skeleton";

/** Avdelningar och rader per avdelning som skelettet visar. */
const CATEGORIES = [5, 3, 4];

/**
 * Laddningsvyn för /inkopslista: samma ramar som ShoppingListOverview.
 * Viktig i affären, på ett långsamt mobilnät.
 */
export function ShoppingListSkeleton() {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8"
    >
      <LoadingStatus label="Laddar inköpslistan" />
      <MemberPageHeader
        title="Inköpslista"
        icon={ShoppingCart}
        illustration="shopping"
      />

      {CATEGORIES.map((rows, category) => (
        <div key={category} className="flex flex-col gap-2">
          <Skeleton className="h-5 w-28" />
          {Array.from({ length: rows }, (_, row) => (
            <Skeleton key={row} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ))}
    </main>
  );
}
