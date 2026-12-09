import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

type BetaNoticeProps = {
  headingId?: string;
  children?: ReactNode;
};

/**
 * Överst på /recept, före guiderna: appen är i beta. Hopfälld från början,
 * texten fälls ut med rubriken. Tas bort när appen är klar.
 */
export function BetaNotice({
  headingId = "beta-rubrik",
  children,
}: BetaNoticeProps) {
  return (
    <aside aria-labelledby={headingId}>
      <details className="group rounded-2xl border border-highlight bg-card text-sm text-card-foreground shadow-md">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:min-h-12 sm:gap-3 sm:px-5 sm:py-3 [&::-webkit-details-marker]:hidden">
          <h2
            id={headingId}
            className="flex flex-wrap items-center gap-2 font-heading text-base font-semibold"
          >
            <span className="rounded-full bg-highlight px-2.5 py-0.5 text-xs font-semibold tracking-wide text-highlight-foreground uppercase">
              Beta
            </span>
            <span className="hidden sm:inline">
              Workeatout är fortfarande i beta
            </span>
          </h2>
          <ChevronDown
            aria-hidden
            className="size-4 shrink-0 transition-transform group-open:rotate-180 sm:size-5"
          />
        </summary>
        <div className="px-4 pb-4 sm:px-5 sm:pb-5">
          <p className="mb-1 font-heading font-semibold sm:hidden">
            Workeatout är fortfarande i beta
          </p>
          <p className="text-muted-foreground">
            Appen går att använda fullt ut, men vi bygger vidare på den. Saker
            kan ändras och det kan finnas fel.
          </p>
          {children}
        </div>
      </details>
    </aside>
  );
}
