"use client";

import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { PasswordField } from "@/components/forms/password-field";
import { changePassword } from "@/lib/actions/account";
import { notifyResult } from "@/lib/notify";
import {
  changePasswordSchema,
  PASSWORD_MIN_LENGTH,
  type ChangePasswordInput,
} from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";

export function ChangePasswordForm() {
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<ChangePasswordInput>>({});
  // Byts efter ett bytt lösenord: fälten ritas om, tomma och med ögat stängt.
  const [formKey, setFormKey] = useState(0);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = changePasswordSchema.safeParse(
      Object.fromEntries(new FormData(form)),
    );
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      const result = await changePassword(parsed.data);
      notifyResult(result);
      if (result.ok) {
        // Lösenorden ska inte ligga kvar i fälten, och inte heller synas.
        form.reset();
        setFormKey((k) => k + 1);
      }
    });
  }

  return (
    <form
      key={formKey}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5"
    >
      <PasswordField
        name="currentPassword"
        label="Nuvarande lösenord"
        autoComplete="current-password"
        required
        error={errors.currentPassword}
      />
      <PasswordField
        name="newPassword"
        label="Nytt lösenord"
        description={`Minst ${PASSWORD_MIN_LENGTH} tecken. Ett långt lösenord är säkrast.`}
        autoComplete="new-password"
        required
        error={errors.newPassword}
      />
      <PasswordField
        name="confirmPassword"
        label="Nytt lösenord igen"
        autoComplete="new-password"
        required
        error={errors.confirmPassword}
      />
      <SubmitButton pending={pending} pendingText="Byter …">
        Byt lösenord
      </SubmitButton>
    </form>
  );
}
