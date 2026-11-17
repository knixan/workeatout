"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { diaryAddPath } from "@/lib/routes";
import { FOOD_SEARCH_MAX, type DiaryMeal } from "@/lib/schemas/food-log";

type FoodSearchBoxProps = {
  /** Sökningen i adressen. */
  query: string;
  date: string;
  meal: DiaryMeal;
};

/** Väntar så här länge efter sista tangenttrycket innan sidan söker. */
const DEBOUNCE_MS = 300;

/**
 * Sökrutan. Sökningen hamnar i adressen (`?sok=`) och servern söker – det är
 * för många livsmedel för att skicka alla till telefonen.
 */
export function FoodSearchBox({ query, date, meal }: FoodSearchBoxProps) {
  const router = useRouter();
  const [value, setValue] = useState(query);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function search(next: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      startTransition(() => {
        router.replace(diaryAddPath({ date, meal, search: next.trim() }), {
          scroll: false,
        });
      });
    }, DEBOUNCE_MS);
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        search(value);
      }}
    >
      <label htmlFor="food-search" className="sr-only">
        Sök livsmedel
      </label>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          id="food-search"
          type="search"
          value={value}
          maxLength={FOOD_SEARCH_MAX}
          onChange={(event) => {
            setValue(event.target.value);
            search(event.target.value);
          }}
          placeholder="Sök, t.ex. banan eller mjölk"
          autoComplete="off"
          enterKeyHint="search"
          aria-busy={pending || undefined}
          className="h-12 w-full rounded-full border border-border-strong bg-card pr-12 pl-10 text-base outline-none placeholder:text-hint focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
        />
        {value !== "" && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              search("");
            }}
            aria-label="Rensa sökningen"
            className="absolute top-1/2 right-1 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X aria-hidden className="size-5" />
          </button>
        )}
      </div>
    </form>
  );
}
