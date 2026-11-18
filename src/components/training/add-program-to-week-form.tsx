"use client";

import { CalendarPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { addToWeekButtonClass } from "@/components/recipes/add-to-week-class";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { applyTrainingProgram } from "@/lib/actions/training-plan";
import { notifyResult } from "@/lib/notify";
import { weekPath } from "@/lib/routes";

type AddProgramToWeekFormProps = {
  programId: string;
  /** "Styrka & puls, 3 dagar/vecka", i frågan innan schemat ersätts. */
  programName: string;
  /** Antal moment i medlemmens schema nu. Fler än 0: fråga först. */
  exerciseCount: number;
};

/**
 * **Lägg i min vecka**: programmet kopieras till medlemmens träningsschema
 * och kan sedan ändras där. Finns det redan moment frågar den först, eftersom
 * de ersätts. Efteråt visas schemat på Min vecka.
 */
export function AddProgramToWeekForm({
  programId,
  programName,
  exerciseCount,
}: AddProgramToWeekFormProps) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [pending, startTransition] = useTransition();

  function apply() {
    startTransition(async () => {
      const result = await applyTrainingProgram({ programId });
      notifyResult(result);
      if (result.ok) {
        setConfirm(false);
        router.push(weekPath("traning"));
      }
    });
  }

  return (
    <>
      <button
        type="button"
        className={addToWeekButtonClass}
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() => (exerciseCount > 0 ? setConfirm(true) : apply())}
      >
        <CalendarPlus aria-hidden className="size-4" />
        {pending ? "Lägger i veckan …" : "Lägg i min vecka"}
      </button>

      <AlertDialog
        open={confirm}
        onOpenChange={(open) => {
          if (!pending) {
            setConfirm(open);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base">
              Ersätta ditt träningsschema?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Ditt schema har {exerciseCount} moment. De ersätts med{" "}
              {programName}. Det som var innan sparas inte.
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
              onClick={apply}
            >
              Ersätt schemat
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
