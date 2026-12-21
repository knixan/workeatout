"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { PasswordField } from "@/components/forms/password-field";
import { TextField } from "@/components/forms/text-field";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import { signUp } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";
import {
  PASSWORD_MIN_LENGTH,
  signUpSchema,
  type SignUpInput,
} from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";

type SignUpFormProps = {
  /** Följer med i bekräftelselänken – redan kontrollerad på servern (safeReturnTo). */
  returnTo: string;
};

export function SignUpForm({ returnTo }: SignUpFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<SignUpInput>>({});
  const termsErrorId = useId();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    // Inte <form action>: React tömmer då formuläret efter varje försök.
    event.preventDefault();
    const parsed = signUpSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      // Servern validerar igen – klientens kontroll går att kringgå.
      const result = await signUp(parsed.data, returnTo);
      notifyResult(result);
      if (result.ok) {
        router.push(ROUTES.checkEmail);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        name="name"
        label="Namn"
        autoComplete="name"
        required
        error={errors.name}
      />
      <TextField
        name="email"
        type="email"
        label="E-post"
        autoComplete="email"
        inputMode="email"
        required
        error={errors.email}
      />
      <PasswordField
        name="password"
        label="Lösenord"
        description={`Minst ${PASSWORD_MIN_LENGTH} tecken. Ett långt lösenord är säkrast.`}
        autoComplete="new-password"
        required
        error={errors.password}
      />

      <div className="flex flex-col gap-2">
        {/* Länkarna öppnas i en ny flik, så att det som redan är ifyllt finns kvar. */}
        <label className="flex items-start gap-3 text-sm leading-snug">
          <Checkbox
            name="acceptTerms"
            required
            aria-invalid={errors.acceptTerms ? true : undefined}
            aria-describedby={errors.acceptTerms ? termsErrorId : undefined}
            className="mt-0.5 size-5"
          />
          <span>
            Jag godkänner{" "}
            <Link
              href={ROUTES.terms}
              target="_blank"
              className="font-medium text-primary underline underline-offset-4"
            >
              villkoren
            </Link>{" "}
            och{" "}
            <Link
              href={ROUTES.privacy}
              target="_blank"
              className="font-medium text-primary underline underline-offset-4"
            >
              integritetspolicyn
            </Link>
          </span>
        </label>
        <FieldError id={termsErrorId} className="text-sm">
          {errors.acceptTerms}
        </FieldError>
      </div>

      <SubmitButton pending={pending} pendingText="Skapar konto …">
        Bli medlem
      </SubmitButton>
    </form>
  );
}
