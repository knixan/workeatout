"use client";

import { Check, Plus, Search } from "lucide-react";
import { useId, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { matchIngredients } from "@/lib/rules/ingredient-match";
import { INGREDIENT_NAME_MAX, UNIT_LABELS } from "@/lib/schemas/ingredient";
import type { IngredientOption } from "@/lib/services/ingredients";
import { cn } from "@/lib/utils";

type IngredientPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ingredients: IngredientOption[];
  /** Ingredienser som redan finns i receptet – visas men går inte att välja. */
  usedIds: ReadonlySet<string>;
  onSelect: (ingredient: IngredientOption) => void;
  /** Admin vill skapa en ny ingrediens med det här namnet. */
  onCreate: (name: string) => void;
};

/** Så kort får sökningen vara innan "Skapa ny" visas. */
const CREATE_MIN_LENGTH = 2;

/**
 * Välj en ingrediens: sök på namn och tryck på en rad. Liknande namn visas
 * före "Skapa ny" ("tomater" → "tomat"), så att samma vara inte hamnar på
 * två rader i inköpslistan.
 */
export function IngredientPickerDialog({
  open,
  onOpenChange,
  ingredients,
  usedIds,
  onSelect,
  onCreate,
}: IngredientPickerDialogProps) {
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const searchId = useId();
  const similarHeadingId = useId();

  const { exact, matches, similar, query } = matchIngredients(
    search,
    ingredients,
  );
  const found = [...(exact ? [exact] : []), ...matches];
  const canCreate = exact === null && query.length >= CREATE_MIN_LENGTH;

  // Dialogen öppnas utifrån, så sökningen töms när den stängs – nästa gång
  // börjar den om från alla ingredienser.
  function handleOpenChange(next: boolean) {
    if (!next) {
      setSearch("");
    }
    onOpenChange(next);
  }

  function select(ingredient: IngredientOption) {
    onSelect(ingredient);
    handleOpenChange(false);
  }

  const count = found.length + similar.length;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        initialFocus={searchRef}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-4 p-5 text-sm sm:max-w-md sm:p-6"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Välj ingrediens
          </DialogTitle>
          <DialogDescription className="text-sm">
            Finns den inte? Sök på namnet och skapa en ny längst ner.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <label htmlFor={searchId} className="sr-only">
            Sök ingrediens
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            ref={searchRef}
            id={searchId}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={INGREDIENT_NAME_MAX}
            placeholder="Sök, t.ex. havregryn"
            autoComplete="off"
            className="h-11 pl-9 text-base md:text-base"
          />
        </div>

        <p className="sr-only" aria-live="polite">
          {query ? `${count} träffar` : ""}
        </p>

        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
          {found.length > 0 && (
            <OptionList
              ingredients={found}
              usedIds={usedIds}
              onSelect={select}
            />
          )}

          {similar.length > 0 && (
            <section aria-labelledby={similarHeadingId} className="mt-4">
              <h3
                id={similarHeadingId}
                className="text-sm font-semibold text-foreground"
              >
                Liknande namn
              </h3>
              <p className="text-sm text-muted-foreground">
                Är det någon av de här? Välj den hellre än att skapa en ny.
              </p>
              <OptionList
                ingredients={similar}
                usedIds={usedIds}
                onSelect={select}
                className="mt-2"
              />
            </section>
          )}

          {query && count === 0 && (
            <p className="py-2 text-muted-foreground">
              Ingen ingrediens heter ”{query}”.
            </p>
          )}

          {canCreate && (
            <button
              type="button"
              onClick={() => {
                handleOpenChange(false);
                onCreate(query);
              }}
              className="mt-4 flex min-h-11 w-full items-center gap-2 rounded-lg border border-dashed border-border-strong px-3 py-2 text-left font-medium text-secondary hover:border-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Plus aria-hidden className="size-4 shrink-0" />
              <span>
                Skapa ny ingrediens ”{query}”
                {count > 0 && (
                  <span className="block text-sm font-normal text-muted-foreground">
                    Ingen av ovanstående
                  </span>
                )}
              </span>
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

type OptionListProps = {
  ingredients: IngredientOption[];
  usedIds: ReadonlySet<string>;
  onSelect: (ingredient: IngredientOption) => void;
  className?: string;
};

function OptionList({
  ingredients,
  usedIds,
  onSelect,
  className,
}: OptionListProps) {
  return (
    <ul className={cn("divide-y divide-divider", className)}>
      {ingredients.map((ingredient) => {
        const used = usedIds.has(ingredient.id);
        return (
          <li key={ingredient.id}>
            <button
              type="button"
              disabled={used}
              onClick={() => onSelect(ingredient)}
              className="flex min-h-11 w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:hover:bg-transparent"
            >
              <span
                className={cn(
                  "min-w-0 flex-1 text-base break-words",
                  used && "text-muted-foreground",
                )}
              >
                {ingredient.name}
              </span>
              {used ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-sm text-muted-foreground">
                  <Check aria-hidden className="size-4" />
                  Finns i receptet
                </span>
              ) : (
                <span className="shrink-0 text-sm text-muted-foreground">
                  {UNIT_LABELS[ingredient.unit]}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
