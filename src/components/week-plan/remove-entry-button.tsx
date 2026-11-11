"use client";

import { X } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { removeWeekEntry } from "@/lib/actions/week-plan";
import { notifyResult } from "@/lib/notify";

type RemoveEntryButtonProps = {
  entryId: string;
  /** Vad som tas bort, för skärmläsare: "Ta bort Kycklingwok från måndag, lunch". */
  label: string;
};

/** Tar bort ett recept ur menyn direkt – det är lätt att lägga tillbaka. */
export function RemoveEntryButton({ entryId, label }: RemoveEntryButtonProps) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-lg"
      className="size-11 text-muted-foreground"
      aria-label={label}
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() =>
        startTransition(async () => {
          notifyResult(await removeWeekEntry({ entryId }));
        })
      }
    >
      <X aria-hidden className="size-5" />
    </Button>
  );
}
