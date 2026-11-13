"use client";

import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { setPortionLevel } from "@/lib/actions/portion";
import { notifyResult } from "@/lib/notify";
import {
  formatPortionLevelDayKcal,
  PORTION_LEVELS,
  PORTION_LEVEL_EXAMPLES,
  PORTION_LEVEL_LABELS,
  setPortionLevelSchema,
  type PortionLevel,
} from "@/lib/schemas/portion";
import { cn } from "@/lib/utils";

type PortionLevelFormProps = {
  /** Det som är sparat. */
  portionLevel: PortionLevel;
};

/**
 * Portionsstorlek: fyra nivåer (Smal–XL) med exempel på vem de brukar
 * passa. Vanliga radioknappar – stora tryckytor och fungerar med tangentbord.
 */
export function PortionLevelForm({ portionLevel }: PortionLevelFormProps) {
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<PortionLevel>(portionLevel);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = setPortionLevelSchema.safeParse({ portionLevel: selected });
    if (!parsed.success) {
      return;
    }
    startTransition(async () => {
      notifyResult(await setPortionLevel(parsed.data));
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2" disabled={pending}>
        <legend className="mb-1 text-sm font-medium">
          Välj den portionsstorlek som passar dig
        </legend>
        {PORTION_LEVELS.map((level) => {
          const checked = selected === level;
          return (
            <label
              key={level}
              className={cn(
                "flex min-h-14 cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                checked
                  ? "border-secondary bg-background"
                  : "border-border-strong hover:border-secondary",
              )}
            >
              <input
                type="radio"
                name="portionLevel"
                value={level}
                checked={checked}
                onChange={() => setSelected(level)}
                className="mt-1 size-5 shrink-0 accent-secondary"
              />
              <span className="flex flex-col gap-0.5">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-medium">
                    {PORTION_LEVEL_LABELS[level]}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {formatPortionLevelDayKcal(level)}
                  </span>
                </span>
                {PORTION_LEVEL_EXAMPLES[level].map((example) => (
                  <span key={example} className="text-sm text-muted-foreground">
                    {example}
                  </span>
                ))}
              </span>
            </label>
          );
        })}
      </fieldset>
      <SubmitButton
        pending={pending}
        pendingText="Sparar …"
        disabled={pending || selected === portionLevel}
      >
        Spara portionsstorlek
      </SubmitButton>
    </form>
  );
}
