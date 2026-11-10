"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { resetPassword } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";
import {
  PASSWORD_MIN_LENGTH,
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";

type ResetPasswordFormProps = {
  /** Från länken i mejlet (?token=). better-auth kontrollerar den på servern. */
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<ResetPasswordInput>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = resetPasswordSchema.safeParse({
      ...Object.fromEntries(new FormData(event.currentTarget)),
      token,
    });
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      const result = await resetPassword(parsed.data);
      notifyResult(result);
      if (result.ok) {
        // Alla sessioner är utloggade – logga in med det nya lösenordet.
        router.replace(ROUTES.signIn);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        name="password"
        type="password"
        label="Nytt lösenord"
        description={`Minst ${PASSWORD_MIN_LENGTH} tecken. Ett långt lösenord är säkrast.`}
        autoComplete="new-password"
        required
        error={errors.password}
      />
      <TextField
        name="confirmPassword"
        type="password"
        label="Nytt lösenord igen"
        autoComplete="new-password"
        required
        error={errors.confirmPassword}
      />
      {errors.token && (
        <p role="alert" className="text-sm text-destructive">
          {errors.token}
        </p>
      )}
      <SubmitButton pending={pending} pendingText="Sparar …">
        Spara nytt lösenord
      </SubmitButton>
    </form>
  );
}
