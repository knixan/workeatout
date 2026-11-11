import { ChevronDown } from "lucide-react";

import type { RecipeGuide as RecipeGuideContent } from "@/components/recipes/recipe-guides-content";

type RecipeGuideProps = RecipeGuideContent & {
  /** Mer innehåll efter styckena, t.ex. en tabell. */
  children?: React.ReactNode;
};

/** En hopfällbar guide (som v1:s InfoDetails). `<details>` fungerar utan JavaScript. */
export function RecipeGuide({ title, paragraphs, children }: RecipeGuideProps) {
  return (
    <details className="group rounded-2xl bg-card text-card-foreground shadow-md">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 font-heading font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="space-y-3 px-5 pb-5 text-sm leading-relaxed">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {children}
      </div>
    </details>
  );
}
