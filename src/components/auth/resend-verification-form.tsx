"use client";

import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { resendVerification } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import {
  resendVerificationSchema,
  type ResendVerificationInput,
} from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";

/** "Skicka igen": en ny länk för att bekräfta e-postadressen. */
export function ResendVerificationForm() {
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<ResendVerificationInput>>(
    {},
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = resendVerificationSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      notifyResult(await resendVerification(parsed.data));
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        name="email"
        type="email"
        label="E-post"
        autoComplete="email"
        inputMode="email"
        required
        error={errors.email}
      />
      <SubmitButton pending={pending} pendingText="Skickar …">
        Skicka ny länk
      </SubmitButton>
    </form>
  );
}
