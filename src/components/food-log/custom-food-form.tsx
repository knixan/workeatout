"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  DiaryDateField,
  DiaryMealField,
} from "@/components/food-log/log-target-fields";
import { notifyLogged } from "@/components/food-log/notify-logged";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { logCustomFood } from "@/lib/actions/food-log";
import { diaryPath } from "@/lib/routes";
import {
  foodLogNutrition,
  formatKcal,
  formatMacros,
} from "@/lib/rules/food-log";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";
import {
  FOOD_LOG_BASE_LABELS,
  FoodLogUnit,
  logCustomFoodSchema,
  type DiaryMeal,
} from "@/lib/schemas/food-log";
import { cn } from "@/lib/utils";

/** Värden att börja med, t.ex. från Open Food Facts. Per 100 g. */
export type CustomFoodInitial = {
  name: string;
  kcal: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
};

type CustomFoodFormProps = {
  date: string;
  today: string;
  meal: DiaryMeal;
  /** Streckkoden, om varan skannades. */
  barcode?: string;
  initial?: CustomFoodInitial;
};

type Fields = {
  name: string;
  unit: FoodLogUnit;
  amount: string;
  kcal: string;
  protein: string;
  carbs: string;
  fat: string;
  meal: DiaryMeal;
  date: string;
};

/** Ett tal i fältet: 3.5 → "3,5", saknas → tomt. */
const toInput = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : String(value).replace(".", ",");

const toNumber = (value: string) => Number(value.replace(",", ".") || "0");

/**
 * Något användaren skriver in själv, eller en skannad vara där värdena kan
 * rättas innan man sparar. Värdena gäller per 100 g eller per portion.
 */
export function CustomFoodForm({
  date,
  today,
  meal,
  barcode,
  initial,
}: CustomFoodFormProps) {
  const router = useRouter();
  const [fields, setFields] = useState<Fields>({
    name: initial?.name ?? "",
    unit: initial ? FoodLogUnit.g : FoodLogUnit.portion,
    amount: initial ? "100" : "1",
    kcal: toInput(initial?.kcal),
    protein: toInput(initial?.protein),
    carbs: toInput(initial?.carbs),
    fat: toInput(initial?.fat),
    meal,
    date,
  });
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [pending, startTransition] = useTransition();
  const base = FOOD_LOG_BASE_LABELS[fields.unit];

  const amount = toNumber(fields.amount);
  const preview =
    Number.isFinite(amount) && amount > 0
      ? foodLogNutrition({
          amount,
          unit: fields.unit,
          kcalPerBase: toNumber(fields.kcal),
          proteinPerBase: toNumber(fields.protein),
          carbsPerBase: toNumber(fields.carbs),
          fatPerBase: toNumber(fields.fat),
        })
      : null;

  function set<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = logCustomFoodSchema.safeParse({ ...fields, barcode });
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error) as FieldErrors<Fields>);
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await logCustomFood(parsed.data);
      notifyLogged(result);
      if (result.ok) {
        router.push(diaryPath(parsed.data.date, today));
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        name="name"
        label="Vad åt du?"
        autoComplete="off"
        value={fields.name}
        onChange={(event) => set("name", event.target.value)}
        error={errors.name}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Värdena gäller</legend>
        <div className="grid grid-cols-2 gap-2">
          {[FoodLogUnit.g, FoodLogUnit.portion].map((unit) => (
            <label
              key={unit}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm has-focus-visible:ring-2 has-focus-visible:ring-ring",
                fields.unit === unit
                  ? "border-secondary bg-background"
                  : "border-border-strong",
              )}
            >
              <input
                type="radio"
                name="unit"
                value={unit}
                checked={fields.unit === unit}
                onChange={() => {
                  set("unit", unit);
                  set("amount", unit === FoodLogUnit.g ? "100" : "1");
                }}
                className="size-5 accent-secondary"
              />
              {FOOD_LOG_BASE_LABELS[unit]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <TextField
          name="kcal"
          label={`Kcal ${base}`}
          inputMode="decimal"
          autoComplete="off"
          value={fields.kcal}
          onChange={(event) => set("kcal", event.target.value)}
          error={errors.kcal}
        />
        <TextField
          name="protein"
          label="Protein (g)"
          inputMode="decimal"
          autoComplete="off"
          value={fields.protein}
          onChange={(event) => set("protein", event.target.value)}
          error={errors.protein}
        />
        <TextField
          name="carbs"
          label="Kolhydrater (g)"
          inputMode="decimal"
          autoComplete="off"
          value={fields.carbs}
          onChange={(event) => set("carbs", event.target.value)}
          error={errors.carbs}
        />
        <TextField
          name="fat"
          label="Fett (g)"
          inputMode="decimal"
          autoComplete="off"
          value={fields.fat}
          onChange={(event) => set("fat", event.target.value)}
          error={errors.fat}
        />
      </div>

      <TextField
        name="amount"
        label={
          fields.unit === FoodLogUnit.g
            ? "Hur mycket åt du? (g)"
            : "Hur många portioner åt du?"
        }
        inputMode="decimal"
        autoComplete="off"
        value={fields.amount}
        onChange={(event) => set("amount", event.target.value)}
        error={errors.amount}
      />

      {preview && (
        <p className="text-sm tabular-nums" aria-live="polite">
          <span className="font-medium">{formatKcal(preview.kcal)}</span>
          <span className="text-muted-foreground">
            {" "}
            · {formatMacros(preview)}
          </span>
        </p>
      )}

      <DiaryMealField
        value={fields.meal}
        onChange={(value) => set("meal", value)}
        error={errors.meal}
      />
      <DiaryDateField
        value={fields.date}
        today={today}
        onChange={(value) => set("date", value)}
        error={errors.date}
      />

      <SubmitButton pending={pending} pendingText="Loggar …">
        Logga
      </SubmitButton>
    </form>
  );
}
