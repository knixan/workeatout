import { ChevronDown } from "lucide-react";

import type { RecipeGuide as RecipeGuideContent } from "@/components/recipes/recipe-guides-content";
import { cn } from "@/lib/utils";

type RecipeGuideProps = RecipeGuideContent & {
  /** Mer innehåll efter styckena, t.ex. en tabell. */
  children?: React.ReactNode;
  compact?: boolean;
};

/** En hopfällbar guide (som v1:s InfoDetails). `<details>` fungerar utan JavaScript. */
export function RecipeGuide({
  title,
  paragraphs,
  children,
  compact,
}: RecipeGuideProps) {
  return (
    <details className="rounded-2xl bg-card text-card-foreground shadow-md [&[open]>summary>svg]:rotate-180">
      <summary
        className={cn(
          "flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 font-heading font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden",
          compact &&
            "max-sm:min-h-[46px] max-sm:gap-1.5 max-sm:px-3 max-sm:py-1 max-sm:text-sm",
        )}
      >
        {title}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-5 shrink-0 transition-transform",
            compact && "max-sm:size-4",
          )}
        />
      </summary>
      <div
        className={cn(
          "space-y-3 px-5 pb-5 text-sm leading-relaxed",
          compact && "max-sm:px-3 max-sm:pb-3",
        )}
      >
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {children}
      </div>
    </details>
  );
}
