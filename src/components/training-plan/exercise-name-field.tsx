"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { useId } from "react";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { exerciseMatchesQuery } from "@/lib/rules/training-plan";
import {
  EXERCISES,
  EXERCISE_CATEGORY_LABELS,
  type Exercise,
} from "@/lib/schemas/exercises";
import { EXERCISE_NAME_MAX } from "@/lib/schemas/training-plan";

/** Så många förslag visas åt gången. Resten hittas genom att skriva mer. */
const SUGGESTION_LIMIT = 8;

type ExerciseNameFieldProps = {
  value: string;
  /** Namnet ändrades. `chosen` är övningen om den valdes i listan, annars null. */
  onChange: (name: string, chosen: Exercise | null) => void;
  error?: string;
};

/**
 * Namnet på momentet, med förslag ur övningslistan medan man skriver (namn
 * och sökord, t.ex. "hip thrust"). Fritext går alltid att använda.
 */
export function ExerciseNameField({
  value,
  onChange,
  error,
}: ExerciseNameFieldProps) {
  const id = useId();
  const descriptionId = `${id}-hjalp`;
  const errorId = `${id}-fel`;

  return (
    <Field data-invalid={error ? true : undefined}>
      <Autocomplete.Root
        items={EXERCISES}
        value={value}
        onValueChange={(next, details) => {
          const chosen =
            details.reason === "item-press"
              ? (EXERCISES.find((exercise) => exercise.name === next) ?? null)
              : null;
          onChange(next, chosen);
        }}
        itemToStringValue={(exercise: Exercise) => exercise.name}
        filter={(exercise: Exercise, query) =>
          exerciseMatchesQuery(exercise, query)
        }
        limit={SUGGESTION_LIMIT}
        autoHighlight
      >
        <FieldLabel htmlFor={id} className="text-sm">
          Vad ska du göra?
        </FieldLabel>
        <Autocomplete.Input
          id={id}
          name="name"
          placeholder="T.ex. knäböj, padel eller löpning"
          maxLength={EXERCISE_NAME_MAX}
          autoComplete="off"
          enterKeyHint="next"
          aria-invalid={error ? true : undefined}
          aria-describedby={[descriptionId, error && errorId]
            .filter(Boolean)
            .join(" ")}
          className="h-11 w-full rounded-md border border-input bg-input/20 px-3 text-base outline-none placeholder:text-hint focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:bg-input/30"
        />
        <Autocomplete.Portal>
          <Autocomplete.Positioner sideOffset={4} className="z-50 outline-none">
            <Autocomplete.Popup className="max-h-[min(var(--available-height),20rem)] w-(--anchor-width) max-w-(--available-width) overflow-y-auto overscroll-contain rounded-lg border border-border-strong bg-popover text-popover-foreground shadow-lg data-empty:hidden">
              <Autocomplete.List className="py-1">
                {(exercise: Exercise) => (
                  <Autocomplete.Item
                    key={exercise.id}
                    value={exercise}
                    className="flex min-h-11 cursor-default items-center justify-between gap-3 px-3 py-2 text-base outline-none select-none data-highlighted:bg-accent"
                  >
                    <span>{exercise.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {EXERCISE_CATEGORY_LABELS[exercise.category]}
                    </span>
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
      <FieldDescription id={descriptionId} className="text-sm">
        Välj ett förslag eller skriv något eget.
      </FieldDescription>
      <FieldError id={errorId} className="text-sm">
        {error}
      </FieldError>
    </Field>
  );
}
