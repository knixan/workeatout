"use client";

import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
import { setPortionLevel } from "@/lib/actions/portion";
import { notifyResult } from "@/lib/notify";
import {
  PORTION_LEVELS,
  PORTION_LEVEL_GUIDE,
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
 * Portionsstorlek: fyra nivåer med ungefärliga kcal per dag och vem de brukar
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
        <legend className="sr-only">Portionsstorlek</legend>
        {PORTION_LEVELS.map((level) => {
          const { dayKcal, fits } = PORTION_LEVEL_GUIDE[level];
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
                <span className="font-medium">
                  {PORTION_LEVEL_LABELS[level]}
                  {level === "standard" && (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      (som recepten)
                    </span>
                  )}
                </span>
                <span className="text-sm text-muted-foreground">
                  {dayKcal}. Brukar passa: {fits.toLowerCase()}.
                </span>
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
