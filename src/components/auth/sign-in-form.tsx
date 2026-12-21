"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { PasswordField } from "@/components/forms/password-field";
import { TextField } from "@/components/forms/text-field";
import { signIn } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";
import { signInSchema, type SignInInput } from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";

type SignInFormProps = {
  /** Dit man skickas efter inloggningen – redan kontrollerad på servern (safeReturnTo). */
  returnTo: string;
};

export function SignInForm({ returnTo }: SignInFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<SignInInput>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    // Inte <form action>: React tömmer då formuläret efter varje försök.
    event.preventDefault();
    const parsed = signInSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      // Servern validerar igen – klientens kontroll går att kringgå.
      const result = await signIn(parsed.data, returnTo);
      notifyResult(result);
      if (result.ok) {
        router.replace(returnTo);
        // Navbaren ligger i rotlayouten, som en vanlig navigering inte hämtar
        // om. refresh() renderar om hela sidan med den nya sessionen, annars
        // syns den utloggade navbaren tills man laddar om.
        router.refresh();
      }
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
      <PasswordField
        name="password"
        label="Lösenord"
        autoComplete="current-password"
        required
        error={errors.password}
      />
      <Link
        href={ROUTES.forgotPassword}
        className="-mt-2 self-end py-2 text-sm font-medium text-primary underline underline-offset-4"
      >
        Glömt lösenordet?
      </Link>
      <SubmitButton pending={pending} pendingText="Loggar in …">
        Logga in
      </SubmitButton>
    </form>
  );
}
