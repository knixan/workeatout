"use client";

import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { updateName } from "@/lib/actions/account";
import { notifyResult } from "@/lib/notify";
import { updateNameSchema, type UpdateNameInput } from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";

type ProfileFormProps = {
  name: string;
  email: string;
};

/** Namn (går att ändra) och e-post (visas bara). */
export function ProfileForm({ name, email }: ProfileFormProps) {
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<UpdateNameInput>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = updateNameSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      notifyResult(await updateName(parsed.data));
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        name="name"
        label="Namn"
        autoComplete="name"
        defaultValue={name}
        required
        error={errors.name}
      />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">E-post</p>
        <p className="text-base break-all">{email}</p>
        <p className="text-sm text-muted-foreground">
          E-postadressen går inte att ändra här.
        </p>
      </div>
      <SubmitButton pending={pending} pendingText="Sparar …">
        Spara namn
      </SubmitButton>
    </form>
  );
}
