"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import {
  INGREDIENT_NOTE_MAX,
  UNIT_LABELS,
  Unit,
} from "@/lib/schemas/ingredient";
import type { IngredientOption } from "@/lib/services/ingredients";

/** En ingrediensrad i formuläret, som text – zod gör om den när den sparas. */
export type IngredientRowValue = {
  /** Bara för React (key) – sparas inte. */
  key: string;
  ingredientId: string;
  amount: string;
  note: string;
};

type RecipeIngredientRowProps = {
  row: IngredientRowValue;
  ingredient: IngredientOption | undefined;
  index: number;
  count: number;
  errors: Record<string, string> | undefined;
  onChange: (row: IngredientRowValue) => void;
  onChangeIngredient: () => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
};

/**
 * En rad: ingrediensen (tryck för att byta), mängd i ingrediensens enhet och
 * en anteckning. Ordningen ändras med pilarna – stora knappar i stället för
 * att dra, som är svårt i mobilen och med tangentbord.
 */
export function RecipeIngredientRow({
  row,
  ingredient,
  index,
  count,
  errors,
  onChange,
  onChangeIngredient,
  onMove,
  onRemove,
}: RecipeIngredientRowProps) {
  const name = ingredient?.name ?? "Okänd ingrediens";
  const toTaste = ingredient?.unit === Unit.efter_smak;

  return (
    <li className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-start gap-1">
        <button
          type="button"
          onClick={onChangeIngredient}
          className="min-h-11 min-w-0 flex-1 rounded-md px-1 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span className="block text-base font-medium break-words">
            {index + 1}. {name}
          </span>
          <span className="block text-sm text-secondary underline-offset-4 hover:underline">
            Byt ingrediens
          </span>
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          disabled={index === 0}
          onClick={() => onMove(-1)}
          aria-label={`Flytta upp ${name}`}
        >
          <ArrowUp aria-hidden className="size-5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          disabled={index === count - 1}
          onClick={() => onMove(1)}
          aria-label={`Flytta ner ${name}`}
        >
          <ArrowDown aria-hidden className="size-5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          onClick={onRemove}
          aria-label={`Ta bort ${name}`}
        >
          <Trash2 aria-hidden className="size-5" />
        </Button>
      </div>

      {errors?.ingredientId && (
        <p className="mt-1 px-1 text-sm text-destructive">
          {errors.ingredientId}
        </p>
      )}

      <div className="mt-2 grid gap-3 sm:grid-cols-[10rem_1fr]">
        {toTaste ? (
          <p className="self-center px-1 text-sm text-muted-foreground">
            Efter smak – ingen mängd
          </p>
        ) : (
          <TextField
            name={`amount-${row.key}`}
            label={`Mängd (${ingredient ? UNIT_LABELS[ingredient.unit] : "–"})`}
            inputMode="decimal"
            autoComplete="off"
            value={row.amount}
            onChange={(event) =>
              onChange({ ...row, amount: event.target.value })
            }
            error={errors?.amount}
          />
        )}
        <TextField
          name={`note-${row.key}`}
          label="Anteckning (valfri)"
          placeholder="t.ex. eller hallon"
          autoComplete="off"
          maxLength={INGREDIENT_NOTE_MAX}
          value={row.note}
          onChange={(event) => onChange({ ...row, note: event.target.value })}
          error={errors?.note}
        />
      </div>
    </li>
  );
}
