"use client";

import { SelectField } from "@/components/forms/select-field";
import { TextField } from "@/components/forms/text-field";
import { addDays, DIARY_DAYS_BACK } from "@/lib/rules/diary-date";
import {
  DIARY_MEALS,
  DIARY_MEAL_LABELS,
  type DiaryMeal,
} from "@/lib/schemas/food-log";

const MEAL_OPTIONS = DIARY_MEALS.map((meal) => ({
  value: meal,
  label: DIARY_MEAL_LABELS[meal],
}));

type DiaryMealFieldProps = {
  value: DiaryMeal;
  onChange: (meal: DiaryMeal) => void;
  error?: string;
};

/** Vilken måltid i dagboken. En vanlig select – telefonens egen väljare. */
export function DiaryMealField({
  value,
  onChange,
  error,
}: DiaryMealFieldProps) {
  return (
    <SelectField
      name="meal"
      label="Måltid"
      options={MEAL_OPTIONS}
      value={value}
      onChange={(event) => onChange(event.target.value as DiaryMeal)}
      error={error}
    />
  );
}

type DiaryDateFieldProps = {
  value: string;
  /** Idag i svensk tid – senaste dagen man kan välja. */
  today: string;
  onChange: (date: string) => void;
  error?: string;
};

/** Vilken dag. Ett datumfält med telefonens kalender, högst idag. */
export function DiaryDateField({
  value,
  today,
  onChange,
  error,
}: DiaryDateFieldProps) {
  return (
    <TextField
      name="date"
      type="date"
      label="Datum"
      value={value}
      min={addDays(today, -DIARY_DAYS_BACK)}
      max={today}
      onChange={(event) => onChange(event.target.value)}
      error={error}
    />
  );
}
