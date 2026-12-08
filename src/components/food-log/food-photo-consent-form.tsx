"use client";

import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { giveFoodPhotoConsentAction } from "@/lib/actions/food-log";
import { notifyResult } from "@/lib/notify";
import {
  FOOD_PHOTO_CONSENT_TEXT,
  FOOD_PHOTO_CONSENT_VERSION,
  giveFoodPhotoConsentSchema,
} from "@/lib/schemas/gemini";

/**
 * Eget samtycke till att bilden skickas till Google (#61), utöver samtycket
 * till matdagboken. En ruta som inte är förkryssad. Servern kontrollerar
 * rutan och versionen.
 */
export function FoodPhotoConsentForm() {
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = giveFoodPhotoConsentSchema.safeParse({
      consent: checked,
      version: FOOD_PHOTO_CONSENT_VERSION,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(null);
    startTransition(async () => {
      notifyResult(await giveFoodPhotoConsentAction(parsed.data));
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border-strong bg-background p-4 has-focus-visible:ring-2 has-focus-visible:ring-ring">
        <Checkbox
          checked={checked}
          onCheckedChange={(value) => setChecked(value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "foto-samtycke-fel" : undefined}
          className="mt-0.5 size-6 rounded-md"
        />
        <span className="text-sm leading-relaxed">
          {FOOD_PHOTO_CONSENT_TEXT}
        </span>
      </label>
      {error && (
        <p
          id="foto-samtycke-fel"
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <SubmitButton pending={pending} pendingText="Sparar …">
        Använd foto
      </SubmitButton>
    </form>
  );
}
