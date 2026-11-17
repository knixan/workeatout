"use client";

import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  DiaryDateField,
  DiaryMealField,
} from "@/components/food-log/log-target-fields";
import { notifyLogged } from "@/components/food-log/notify-logged";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { logFood } from "@/lib/actions/food-log";
import { diaryPath } from "@/lib/routes";
import {
  foodLogNutrition,
  formatKcal,
  formatMacros,
} from "@/lib/rules/food-log";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";
import {
  FoodLogUnit,
  logFoodSchema,
  type DiaryMeal,
} from "@/lib/schemas/food-log";

type Food = {
  id: number;
  name: string;
  /** Per 100 g. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

type LogFoodButtonProps = {
  food: Food;
  date: string;
  today: string;
  meal: DiaryMeal;
};

/**
 * Ett livsmedel i träfflistan. Tryck för att välja mängd och logga.
 * Näringsvärdena läser servern själv – här visas de bara som förhandsvisning.
 */
export function LogFoodButton({ food, date, today, meal }: LogFoodButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-14 w-full items-center gap-3 rounded-md py-2 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{food.name}</span>
          <span className="block text-sm text-muted-foreground tabular-nums">
            {formatKcal(food.kcal)} per 100 g
          </span>
        </span>
        <Plus aria-hidden className="size-5 shrink-0 text-secondary" />
        <span className="sr-only">Logga</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[90dvh] gap-0 overflow-y-auto p-0 text-sm max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none sm:max-w-md max-sm:data-open:slide-in-from-bottom-10"
        >
          <div className="flex items-start justify-between gap-2 border-b border-divider py-2 pr-2 pl-4">
            <div className="py-2">
              <DialogTitle className="font-heading text-xl leading-snug font-semibold">
                {food.name}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground tabular-nums">
                {formatKcal(food.kcal)} per 100 g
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
          {open && (
            <LogFoodForm
              food={food}
              date={date}
              today={today}
              meal={meal}
              onDone={() => setOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </li>
  );
}

type LogFoodFormProps = LogFoodButtonProps & { onDone: () => void };

type Fields = { grams: string; date: string; meal: DiaryMeal };

function LogFoodForm({ food, date, today, meal, onDone }: LogFoodFormProps) {
  const router = useRouter();
  const [fields, setFields] = useState<Fields>({ grams: "100", date, meal });
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [pending, startTransition] = useTransition();

  const grams = Number(fields.grams.replace(",", "."));
  const preview =
    Number.isFinite(grams) && grams > 0
      ? foodLogNutrition({
          amount: grams,
          unit: FoodLogUnit.g,
          kcalPerBase: food.kcal,
          proteinPerBase: food.protein,
          carbsPerBase: food.carbs,
          fatPerBase: food.fat,
        })
      : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = logFoodSchema.safeParse({ foodId: food.id, ...fields });
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error) as FieldErrors<Fields>);
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await logFood(parsed.data);
      notifyLogged(result);
      if (result.ok) {
        onDone();
        router.push(diaryPath(parsed.data.date, today));
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
    >
      <TextField
        name="grams"
        label="Mängd (g)"
        inputMode="decimal"
        autoComplete="off"
        value={fields.grams}
        onChange={(event) =>
          setFields({ ...fields, grams: event.target.value })
        }
        error={errors.grams}
        description="Ett glas mjölk är ca 200 g, en banan utan skal ca 120 g."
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
        onChange={(value) => setFields({ ...fields, meal: value })}
        error={errors.meal}
      />
      <DiaryDateField
        value={fields.date}
        today={today}
        onChange={(value) => setFields({ ...fields, date: value })}
        error={errors.date}
      />
      <SubmitButton pending={pending} pendingText="Loggar …">
        Logga
      </SubmitButton>
    </form>
  );
}
