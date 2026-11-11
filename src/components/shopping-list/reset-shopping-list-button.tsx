"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type ResetShoppingListButtonProps = {
  /** Nollställer i listan direkt (optimistiskt) och sparar i bakgrunden. */
  onConfirm: () => void;
};

/**
 * **Nollställ** med bekräftelse: inget är plockat eller hemma längre. Egna
 * mängder ligger kvar. Menyn påverkas inte – det gör **Börja om** i veckan.
 */
export function ResetShoppingListButton({
  onConfirm,
}: ResetShoppingListButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button variant="outline" className="h-11 gap-2 px-4 text-sm" />
        }
      >
        <RotateCcw aria-hidden className="size-4" />
        Nollställ
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base">
            Nollställ bockarna?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm">
            Allt blir kvar att handla igen – även det du markerat att du har
            hemma. Mängder du ändrat ligger kvar.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 text-sm">Avbryt</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            className="h-11 text-sm hover:bg-primary-hover"
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
          >
            Nollställ
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
