"use client";

import { useId } from "react";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

type SelectFieldProps = Omit<React.ComponentProps<"select">, "id" | "size"> & {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  /** Hjälptext under fältet. */
  description?: string;
  /** Felet från zod för fältet, visas under fältet. */
  error?: string;
};

/**
 * Etikett, lista, hjälptext och fel i ett – som TextField. En vanlig
 * `<select>`: telefonen visar sin egen väljare, som är lätt att träffa.
 */
export function SelectField({
  label,
  options,
  description,
  error,
  ...props
}: SelectFieldProps) {
  const id = useId();
  const descriptionId = `${id}-hjalp`;
  const errorId = `${id}-fel`;
  const describedBy =
    [description && descriptionId, error && errorId]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id} className="text-sm">
        {label}
      </FieldLabel>
      <NativeSelect
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        // 44 px högt och 16 px text, som TextField (mindre text får iOS att zooma).
        className="w-full [&_select]:h-11 [&_select]:pr-9 [&_select]:pl-3 [&_select]:text-base [&>svg]:right-3 [&>svg]:size-4"
        {...props}
      >
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {description && (
        <FieldDescription id={descriptionId} className="text-sm">
          {description}
        </FieldDescription>
      )}
      <FieldError id={errorId} className="text-sm">
        {error}
      </FieldError>
    </Field>
  );
}
