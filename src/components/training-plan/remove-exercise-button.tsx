"use client";

import { X } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { removeTrainingExercise } from "@/lib/actions/training-plan";
import { notifyResult } from "@/lib/notify";

type RemoveExerciseButtonProps = {
  entryId: string;
  /** För skärmläsare: "Ta bort Knäböj från dag 1". */
  label: string;
};

/** Tar bort ett moment direkt, eftersom det är lätt att lägga till igen. */
export function RemoveExerciseButton({
  entryId,
  label,
}: RemoveExerciseButtonProps) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-lg"
      className="size-11 shrink-0 text-muted-foreground"
      aria-label={label}
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() =>
        startTransition(async () => {
          notifyResult(await removeTrainingExercise({ entryId }));
        })
      }
    >
      <X aria-hidden className="size-5" />
    </Button>
  );
}
