"use client";

import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { requestPasswordReset } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";

export function ForgotPasswordForm() {
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<ForgotPasswordInput>>({});
  // Visas efter ett lyckat svar – samma text oavsett om adressen finns.
  const [sent, setSent] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = forgotPasswordSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      const result = await requestPasswordReset(parsed.data);
      notifyResult(result);
      setSent(result.ok);
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        name="email"
        type="email"
        label="E-post"
        autoComplete="email"
        inputMode="email"
        required
        error={errors.email}
      />
      {sent && (
        <p role="status" className="text-sm text-muted-foreground">
          Om adressen finns hos oss har vi skickat en länk dit. Kolla också
          skräpposten.
        </p>
      )}
      <SubmitButton pending={pending} pendingText="Skickar …">
        {sent ? "Skicka igen" : "Skicka länk"}
      </SubmitButton>
    </form>
  );
}
