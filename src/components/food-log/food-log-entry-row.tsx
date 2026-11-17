"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useId, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  deleteFoodLogEntries,
  updateFoodLogAmount,
} from "@/lib/actions/food-log";
import { notifyResult } from "@/lib/notify";
import {
  foodLogNutrition,
  formatFoodLogAmount,
  formatKcal,
  formatMacros,
} from "@/lib/rules/food-log";
import {
  FOOD_LOG_BASE_LABELS,
  FOOD_LOG_UNIT_LABELS,
  FoodLogUnit,
  updateFoodLogAmountSchema,
} from "@/lib/schemas/food-log";
import type { FoodLogEntry } from "@/lib/services/food-log";

type FoodLogEntryRowProps = {
  entry: FoodLogEntry;
};

/** "1.5" → "1,5" i fältet. */
const toInput = (value: number) => String(value).replace(".", ",");

/**
 * En post i dagboken. Tryck på den för att ändra mängden eller ta bort den
 * (ett ark underifrån i mobilen).
 */
export function FoodLogEntryRow({ entry }: FoodLogEntryRowProps) {
  const [open, setOpen] = useState(false);
  const nutrition = foodLogNutrition(entry);

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-14 w-full items-center gap-3 rounded-md py-2 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-medium first-letter:uppercase">
            {entry.name}
          </span>
          <span className="block text-sm text-muted-foreground tabular-nums">
            {formatFoodLogAmount(entry.amount, entry.unit)} ·{" "}
            {formatKcal(nutrition.kcal)}
          </span>
        </span>
        <Pencil aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <span className="sr-only">Ändra eller ta bort</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[90dvh] gap-0 overflow-y-auto p-0 text-sm max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none sm:max-w-md max-sm:data-open:slide-in-from-bottom-10"
        >
          <div className="flex items-start justify-between gap-2 border-b border-divider py-2 pr-2 pl-4">
            <div className="py-2">
              <DialogTitle className="font-heading text-xl leading-snug font-semibold first-letter:uppercase">
                {entry.name}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground tabular-nums">
                {formatKcal(entry.kcalPerBase)}{" "}
                {FOOD_LOG_BASE_LABELS[entry.unit]}
              </DialogDescription>
            </div>
            <DialogClose
              render={
                <Button variant="ghost" size="icon-lg" className="size-11" />
              }
            >
              <X aria-hidden className="size-5" />
              <span className="sr-only">Stäng</span>
            </DialogClose>
          </div>
          {/* Formuläret börjar om varje gång arket öppnas. */}
          {open && <EntryForm entry={entry} onDone={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </li>
  );
}

type EntryFormProps = {
  entry: FoodLogEntry;
  onDone: () => void;
};

function EntryForm({ entry, onDone }: EntryFormProps) {
  const inputId = useId();
  const errorId = useId();
  const [value, setValue] = useState(toInput(entry.amount));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const parsedAmount = Number(value.replace(",", "."));
  const preview =
    Number.isFinite(parsedAmount) && parsedAmount > 0
      ? foodLogNutrition({ ...entry, amount: parsedAmount })
      : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = updateFoodLogAmountSchema.safeParse({
      entryId: entry.id,
      amount: value,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await updateFoodLogAmount(parsed.data);
      notifyResult(result);
      if (result.ok) {
        onDone();
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteFoodLogEntries({ entryIds: [entry.id] });
      notifyResult(result);
      if (result.ok) {
        onDone();
      }
    });
  }

  return (
    <div className="flex flex-col gap-6 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
        <label htmlFor={inputId} className="text-base font-medium">
          Mängd ({FOOD_LOG_UNIT_LABELS[entry.unit]})
        </label>
        <div className="flex gap-2">
          <Input
            id={inputId}
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-invalid={error !== null || undefined}
            aria-describedby={error ? errorId : undefined}
            className="h-11 flex-1 text-base md:text-base"
          />
          <Button
            type="submit"
            disabled={pending}
            aria-busy={pending || undefined}
            className="h-11 px-4 text-sm hover:bg-primary-hover"
          >
            Spara
          </Button>
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {preview && (
          <p className="text-sm text-muted-foreground tabular-nums">
            {formatKcal(preview.kcal)} · {formatMacros(preview)}
          </p>
        )}
        {entry.unit === FoodLogUnit.portion && (
          <p className="text-sm text-muted-foreground">
            Åt du en halv portion? Skriv 0,5.
          </p>
        )}
      </form>

      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={handleDelete}
        className="h-11 gap-2 self-start px-4 text-sm text-destructive"
      >
        <Trash2 aria-hidden className="size-4" />
        Ta bort ur dagboken
      </Button>
    </div>
  );
}
