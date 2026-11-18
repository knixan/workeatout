"use client";

import { useId, useState, useTransition } from "react";

import { SelectField } from "@/components/forms/select-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { ExerciseNameField } from "@/components/training-plan/exercise-name-field";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  addTrainingExercise,
  updateTrainingExercise,
} from "@/lib/actions/training-plan";
import { notifyResult } from "@/lib/notify";
import {
  applyExerciseChoice,
  findExerciseByName,
  type TrainingExerciseFormValues,
} from "@/lib/rules/training-plan";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";
import { dayLabel } from "@/lib/schemas/meal-plan";
import {
  DURATION_UNITS,
  DURATION_UNIT_LABELS,
  EXERCISE_NOTE_MAX,
  TRAINING_EXERCISE_KINDS,
  TRAINING_EXERCISE_KIND_LABELS,
  TrainingExerciseKind,
  trainingExerciseSchema,
} from "@/lib/schemas/training-plan";
import { cn } from "@/lib/utils";

type ExerciseFormProps = {
  /** Ändra: momentets id. Utelämnat: lägg till ett nytt moment. */
  entryId?: string;
  initial: TrainingExerciseFormValues;
  day: number;
  dayCount: number;
  /** Körs när servern har sparat, så att dialogen stängs. */
  onDone: () => void;
};

/**
 * Ett moment: namn (med förslag), typ och bara fälten för vald typ, dag och
 * anteckning. Formuläret kontrollerar först själv, servern har sista ordet.
 */
export function ExerciseForm({
  entryId,
  initial,
  day: initialDay,
  dayCount,
  onDone,
}: ExerciseFormProps) {
  const [form, setForm] = useState(initial);
  const [day, setDay] = useState(String(initialDay));
  const [errors, setErrors] = useState<FieldErrors<TrainingExerciseFormValues>>(
    {},
  );
  const [pending, startTransition] = useTransition();
  const noteId = useId();

  function set<K extends keyof TrainingExerciseFormValues>(
    key: K,
    value: TrainingExerciseFormValues[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = trainingExerciseSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(
        firstFieldErrors(
          parsed.error,
        ) as FieldErrors<TrainingExerciseFormValues>,
      );
      return;
    }
    setErrors({});
    startTransition(async () => {
      // Formulärets text skickas. Servern validerar med samma schema.
      const result = entryId
        ? await updateTrainingExercise({ entryId, day, exercise: form })
        : await addTrainingExercise({ day, exercise: form });
      notifyResult(result);
      if (result.ok) {
        onDone();
      }
    });
  }

  const hasSides =
    form.kind === TrainingExerciseKind.reps ||
    form.kind === TrainingExerciseKind.time;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <ExerciseNameField
        value={form.name}
        error={errors.name}
        onChange={(name, chosen) => {
          setForm((current) =>
            chosen
              ? applyExerciseChoice(current, chosen)
              : {
                  ...current,
                  name,
                  exerciseId: findExerciseByName(name)?.id ?? "",
                },
          );
        }}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Hur mäts det?</legend>
        <div className="grid grid-cols-3 gap-2">
          {TRAINING_EXERCISE_KINDS.map((kind) => (
            <label
              key={kind}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-2 text-center text-sm has-focus-visible:ring-2 has-focus-visible:ring-ring",
                form.kind === kind
                  ? "border-secondary bg-background font-medium"
                  : "border-border-strong",
              )}
            >
              <input
                type="radio"
                name="kind"
                value={kind}
                checked={form.kind === kind}
                onChange={() => set("kind", kind)}
                className="sr-only"
              />
              {TRAINING_EXERCISE_KIND_LABELS[kind]}
            </label>
          ))}
        </div>
      </fieldset>

      {form.kind === TrainingExerciseKind.reps && (
        <div className="grid grid-cols-3 gap-3">
          <TextField
            name="sets"
            label="Set"
            inputMode="numeric"
            autoComplete="off"
            value={form.sets}
            onChange={(event) => set("sets", event.target.value)}
            error={errors.sets}
          />
          <TextField
            name="reps"
            label="Reps"
            inputMode="numeric"
            autoComplete="off"
            value={form.reps}
            onChange={(event) => set("reps", event.target.value)}
            error={errors.reps}
          />
          <TextField
            name="repsMax"
            label="Upp till"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Valfritt"
            value={form.repsMax}
            onChange={(event) => set("repsMax", event.target.value)}
            error={errors.repsMax}
          />
        </div>
      )}

      {form.kind === TrainingExerciseKind.time && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <TextField
              name="duration"
              label="Tid"
              inputMode="decimal"
              autoComplete="off"
              value={form.duration}
              onChange={(event) => set("duration", event.target.value)}
              error={errors.duration}
            />
            <TextField
              name="durationMax"
              label="Upp till"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Valfritt"
              value={form.durationMax}
              onChange={(event) => set("durationMax", event.target.value)}
              error={errors.durationMax}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              name="durationUnit"
              label="I"
              options={DURATION_UNITS.map((unit) => ({
                value: unit,
                label: DURATION_UNIT_LABELS[unit],
              }))}
              value={form.durationUnit}
              onChange={(event) =>
                set("durationUnit", event.target.value === "s" ? "s" : "min")
              }
              error={errors.durationUnit}
            />
            <TextField
              name="sets"
              label="Set"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Valfritt"
              value={form.sets}
              onChange={(event) => set("sets", event.target.value)}
              error={errors.sets}
            />
          </div>
        </>
      )}

      {form.kind === TrainingExerciseKind.distance && (
        <TextField
          name="distanceKm"
          label="Sträcka (km)"
          inputMode="decimal"
          autoComplete="off"
          value={form.distanceKm}
          onChange={(event) => set("distanceKm", event.target.value)}
          error={errors.distanceKm}
        />
      )}

      {hasSides && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="perSide"
            checked={form.perSide}
            onChange={(event) => set("perSide", event.target.checked)}
            className="size-5 accent-secondary"
          />
          Per sida eller ben
        </label>
      )}

      <SelectField
        name="day"
        label="Dag"
        options={Array.from({ length: dayCount }, (_, index) => ({
          value: String(index + 1),
          label: dayLabel(index + 1),
        }))}
        value={day}
        onChange={(event) => setDay(event.target.value)}
      />

      <Field data-invalid={errors.note ? true : undefined}>
        <FieldLabel htmlFor={noteId} className="text-sm">
          Anteckning (valfritt)
        </FieldLabel>
        <Textarea
          id={noteId}
          name="note"
          maxLength={EXERCISE_NOTE_MAX}
          placeholder="T.ex. lugnt tempo eller vilken vikt"
          value={form.note}
          onChange={(event) => set("note", event.target.value)}
          aria-invalid={errors.note ? true : undefined}
          className="text-base md:text-base"
        />
        <FieldError className="text-sm">{errors.note}</FieldError>
      </Field>

      <SubmitButton pending={pending} pendingText="Sparar …">
        {entryId ? "Spara" : "Lägg till"}
      </SubmitButton>
    </form>
  );
}
