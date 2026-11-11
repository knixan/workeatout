"use client";

import { RotateCcw } from "lucide-react";
import { useState, useTransition } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { startNewWeek } from "@/lib/actions/week-plan";
import { notifyResult } from "@/lib/notify";

type NewWeekButtonProps = {
  /** Finns det recept i menyn? Annars finns bara bockarna att nollställa. */
  hasEntries: boolean;
};

/**
 * **Ny vecka** med bekräftelse. Bockarna i inköpslistan nollställs alltid –
 * användaren väljer om recepten ska ligga kvar. Ingen historik sparas.
 */
export function NewWeekButton({ hasEntries }: NewWeekButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function run(keepMenu: boolean) {
    startTransition(async () => {
      const result = await startNewWeek({ keepMenu });
      notifyResult(result);
      if (result.ok) {
        setOpen(false);
      }
    });
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        // Dialogen får inte stängas mitt i.
        if (!pending) {
          setOpen(next);
        }
      }}
    >
      <AlertDialogTrigger
        render={
          <Button variant="outline" className="h-11 gap-2 px-4 text-sm" />
        }
      >
        <RotateCcw aria-hidden className="size-4" />
        Ny vecka
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base">
            Börja en ny vecka?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm">
            {hasEntries
              ? "Bockarna i inköpslistan nollställs. Vill du behålla recepten eller börja med en tom meny? Den gamla veckan sparas inte."
              : "Menyn gäller från den här veckan och bockarna i inköpslistan nollställs."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending} className="h-11 text-sm">
            Avbryt
          </AlertDialogCancel>
          {hasEntries && (
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              className="h-11 text-sm"
              onClick={() => run(false)}
            >
              Töm menyn
            </Button>
          )}
          <Button
            type="button"
            disabled={pending}
            className="h-11 text-sm hover:bg-primary-hover"
            onClick={() => run(true)}
          >
            {hasEntries ? "Behåll recepten" : "Börja ny vecka"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
