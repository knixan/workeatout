"use client";

import { useId } from "react";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type TextFieldProps = Omit<React.ComponentProps<"input">, "id"> & {
  name: string;
  label: string;
  /** Hjälptext under fältet, t.ex. "Minst 8 tecken". */
  description?: string;
  /** Felet från zod för fältet, visas under fältet. */
  error?: string;
  /** En knapp inne i fältet, längst till höger (t.ex. ögat i PasswordField). */
  endAdornment?: React.ReactNode;
};

/**
 * Etikett, fält, hjälptext och fel i ett. Stort fält för mobilen: 44 px högt
 * och 16 px text (mindre text får iOS att zooma in när fältet får fokus).
 */
export function TextField({
  label,
  description,
  error,
  endAdornment,
  className,
  ...props
}: TextFieldProps) {
  const id = useId();
  const descriptionId = `${id}-hjalp`;
  const errorId = `${id}-fel`;
  // Skärmläsaren läser upp hjälptexten och felet när fältet får fokus.
  const describedBy =
    [description && descriptionId, error && errorId]
      .filter(Boolean)
      .join(" ") || undefined;

  const input = (
    <Input
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      className={cn(
        "h-11 px-3 text-base md:text-base",
        endAdornment && "pr-12",
        className,
      )}
      {...props}
    />
  );

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id} className="text-sm">
        {label}
      </FieldLabel>
      {endAdornment ? (
        <div className="relative">
          {input}
          <div className="absolute inset-y-0 right-0 flex items-center">
            {endAdornment}
          </div>
        </div>
      ) : (
        input
      )}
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
