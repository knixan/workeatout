"use client";

import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { giveFoodDiaryConsent } from "@/lib/actions/food-log";
import { notifyResult } from "@/lib/notify";
import {
  FOOD_DIARY_CONSENT_TEXT,
  FOOD_DIARY_CONSENT_VERSION,
  giveConsentSchema,
} from "@/lib/schemas/food-log";

/**
 * Uttryckligt samtycke (GDPR art. 9.2 a): en egen ruta som inte är förkryssad
 * och inte är en del av villkoren. Servern kontrollerar rutan och versionen.
 */
export function DiaryConsentForm() {
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = giveConsentSchema.safeParse({
      consent: checked,
      version: FOOD_DIARY_CONSENT_VERSION,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(null);
    startTransition(async () => {
      notifyResult(await giveFoodDiaryConsent(parsed.data));
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border-strong bg-background p-4 has-focus-visible:ring-2 has-focus-visible:ring-ring">
        <Checkbox
          checked={checked}
          onCheckedChange={(value) => setChecked(value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "samtycke-fel" : undefined}
          className="mt-0.5 size-6 rounded-md"
        />
        <span className="text-sm leading-relaxed">
          {FOOD_DIARY_CONSENT_TEXT}
        </span>
      </label>
      {error && (
        <p id="samtycke-fel" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <SubmitButton pending={pending} pendingText="Startar …">
        Starta matdagboken
      </SubmitButton>
    </form>
  );
}
