import Link from "next/link";

import { addToWeekButtonClass } from "@/components/recipes/add-to-week-class";
import { AddProgramToWeekForm } from "@/components/training/add-program-to-week-form";
import { ROUTES, trainingForForm } from "@/lib/routes";
import { withReturnTo } from "@/lib/rules/return-to";
import type { TrainingProgram } from "@/lib/schemas/training-programs";

type AddProgramToWeekButtonProps = {
  program: TrainingProgram;
  programName: string;
  /** Inloggad: antal moment i schemat nu. null = utloggad. */
  exerciseCount: number | null;
};

/** **Lägg i min vecka** för inloggade, annars en väg till att bli medlem (som recepten). */
export function AddProgramToWeekButton({
  program,
  programName,
  exerciseCount,
}: AddProgramToWeekButtonProps) {
  if (exerciseCount !== null) {
    return (
      <AddProgramToWeekForm
        programId={program.id}
        programName={programName}
        exerciseCount={exerciseCount}
      />
    );
  }

  // Tillbaka till samma program efter inloggningen.
  const returnTo = trainingForForm(program.form, program.daysPerWeek);

  return (
    <div className="flex flex-col gap-2">
      <Link
        href={withReturnTo(ROUTES.signUp, returnTo)}
        className={addToWeekButtonClass}
      >
        Bli medlem och lägg i veckan
      </Link>
      <p className="text-center text-sm text-muted-foreground sm:text-left">
        Redan medlem?{" "}
        <Link
          href={withReturnTo(ROUTES.signIn, returnTo)}
          className="font-medium text-primary underline underline-offset-4"
        >
          Logga in
        </Link>
      </p>
    </div>
  );
}
