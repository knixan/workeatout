"use client";

import { Search, X } from "lucide-react";
import { useState, type ReactNode } from "react";

import { RecipeCard } from "@/components/recipes/recipe-card";
import { searchRecipes } from "@/lib/rules/recipe-search";
import type { WeekTarget } from "@/lib/schemas/meal-plan";
import type { RecipeListItem } from "@/lib/services/recipes";
import { cn } from "@/lib/utils";

type RecipeSearchListProps = {
  recipes: RecipeListItem[];
  /** Platsen i veckan man väljer ett recept till, från Lägg till/Byt. */
  target?: WeekTarget;
  filters: ReactNode;
  mobileHelp?: ReactNode;
};

/**
 * Sökrutan och receptkorten. Sökningen sker i webbläsaren bland recepten som
 * redan är hämtade (med måltidsfiltret), så träffarna kommer medan man skriver.
 */
export function RecipeSearchList({
  recipes,
  target,
  filters,
  mobileHelp,
}: RecipeSearchListProps) {
  const [query, setQuery] = useState("");
  const hits = searchRecipes(recipes, query);
  const searching = query.trim() !== "";

  return (
    <>
      {/* Ett sökfält med samma tillstånd. Filtret följer läsordningen i båda lägen. */}
      <div className="hidden sm:block">{filters}</div>
      <div role="search" className="sm:mt-6">
        <label htmlFor="recipe-search" className="sr-only">
          Sök recept
        </label>
        <div className="relative max-w-md">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="recipe-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Sök på recept eller ingrediens"
            autoComplete="off"
            enterKeyHint="search"
            className={cn(
              "h-11 w-full rounded-full border border-border-strong bg-card pl-10 text-base outline-none placeholder:text-hint focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 sm:h-12 sm:pr-12 [&::-webkit-search-cancel-button]:hidden",
              searching ? "pr-12" : "pr-3",
            )}
          />
          {searching && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Rensa sökningen"
              className="absolute top-1/2 right-1 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
        </div>
      </div>
      <div className="mt-2 space-y-3 sm:hidden">
        {filters}
        {mobileHelp}
      </div>

      {/* aria-live: skärmläsare får höra antalet träffar när man skriver. */}
      <p
        aria-live="polite"
        className="mt-3 text-sm text-muted-foreground sm:mt-4"
      >
        {searching
          ? `${hits.length} av ${recipes.length} recept`
          : `${recipes.length} recept`}
      </p>

      {hits.length > 0 ? (
        <ul className="mt-2 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {hits.map((recipe) => (
            <li key={recipe.id}>
              <RecipeCard recipe={recipe} target={target} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-center">
          {searching
            ? `Inga recept matchar "${query.trim()}".`
            : "Här finns inga recept än."}
        </p>
      )}
    </>
  );
}
