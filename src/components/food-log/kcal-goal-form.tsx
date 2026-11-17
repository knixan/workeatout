"use client";

import { useState, useTransition } from "react";

import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { setKcalGoal } from "@/lib/actions/food-log";
import { notifyResult } from "@/lib/notify";
import { setKcalGoalSchema } from "@/lib/schemas/food-log";

type KcalGoalFormProps = {
  kcalGoal: number | null;
};

/** Ett eget dagsmål i kcal. Tomt fält = inget mål. */
export function KcalGoalForm({ kcalGoal }: KcalGoalFormProps) {
  const [value, setValue] = useState(kcalGoal === null ? "" : String(kcalGoal));
  const [error, setError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  function save(input: string) {
    const parsed = setKcalGoalSchema.safeParse({ kcalGoal: input });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(undefined);
    startTransition(async () => {
      notifyResult(await setKcalGoal(parsed.data));
    });
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save(value);
      }}
      className="flex flex-col gap-3"
    >
      <TextField
        name="kcalGoal"
        label="Mål (kcal per dag)"
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={error}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending || undefined}
          className="h-11 flex-1 px-4 text-sm hover:bg-primary-hover"
        >
          Spara mål
        </Button>
        {kcalGoal !== null && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            className="h-11 flex-1 px-4 text-sm"
            onClick={() => {
              setValue("");
              save("");
            }}
          >
            Ta bort målet
          </Button>
        )}
      </div>
    </form>
  );
}
