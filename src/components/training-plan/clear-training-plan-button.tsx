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
import { clearTrainingPlan } from "@/lib/actions/training-plan";
import { notifyResult } from "@/lib/notify";

/** **Börja om** på träningen, med bekräftelse. Det som var innan sparas inte. */
export function ClearTrainingPlanButton() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const result = await clearTrainingPlan();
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
        Börja om
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base">
            Töm träningsschemat?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm">
            Alla moment tas bort. Antalet dagar ligger kvar. Det som var innan
            sparas inte.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending} className="h-11 text-sm">
            Avbryt
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            className="h-11 text-sm"
            onClick={run}
          >
            Töm schemat
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
