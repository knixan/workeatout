"use client";

import { Check, X } from "lucide-react";
import { useState, useTransition } from "react";

import { DiaryDateField } from "@/components/food-log/log-target-fields";
import { notifyLogged } from "@/components/food-log/notify-logged";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { logMenuDay, logMenuEntry } from "@/lib/actions/food-log";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";
import { logMenuDaySchema, logMenuEntrySchema } from "@/lib/schemas/food-log";
import { cn } from "@/lib/utils";

type LogMenuDialogProps = {
  /** Idag i svensk tid – förvalt datum. */
  today: string;
  /** Rubriken i dialogen, t.ex. "Havregrynsgröt" eller "Allt från Dag 2". */
  title: string;
  /** Vad som loggas, för skärmläsare på knappen. */
  label: string;
  /** Text på knappen. */
  buttonText: string;
  className?: string;
} & (
  | { kind: "entry"; entryId: string }
  | { kind: "day"; day: number; mealCount: number }
);

type Fields = { date: string; portions: string };

/**
 * **Jag åt det här** (en måltid) eller **Jag åt allt** (hela dagen) i veckan.
 * Menyns dagar är inga datum, så användaren väljer dag – förvalt idag. En
 * måltid kan loggas med fler eller färre portioner, en hel dag med en var.
 */
export function LogMenuDialog(props: LogMenuDialogProps) {
  const { today, title, label, buttonText, className } = props;
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState<Fields>({ date: today, portions: "1" });
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let log: () => ReturnType<typeof logMenuEntry>;
    if (props.kind === "entry") {
      const parsed = logMenuEntrySchema.safeParse({
        entryId: props.entryId,
        ...fields,
      });
      if (!parsed.success) {
        setErrors(firstFieldErrors(parsed.error) as FieldErrors<Fields>);
        return;
      }
      log = () => logMenuEntry(parsed.data);
    } else {
      const parsed = logMenuDaySchema.safeParse({
        day: props.day,
        date: fields.date,
      });
      if (!parsed.success) {
        setErrors(firstFieldErrors(parsed.error) as FieldErrors<Fields>);
        return;
      }
      log = () => logMenuDay(parsed.data);
    }
    setErrors({});
    startTransition(async () => {
      const result = await log();
      notifyLogged(result);
      if (result.ok) {
        setOpen(false);
        setFields({ date: today, portions: "1" });
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) {
          setOpen(next);
        }
      }}
    >
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={label}
            className={cn(
              "inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-medium text-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              className,
            )}
          />
        }
      >
        <Check aria-hidden className="size-4" />
        {buttonText}
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] gap-0 overflow-y-auto p-0 text-sm max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none sm:max-w-md max-sm:data-open:slide-in-from-bottom-10"
      >
        <div className="flex items-start justify-between gap-2 border-b border-divider py-2 pr-2 pl-4">
          <div className="py-2">
            <DialogTitle className="font-heading text-xl leading-snug font-semibold">
              {title}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {props.kind === "entry"
                ? "Loggas i matdagboken med receptets ungefärliga kcal per portion."
                : `${props.mealCount} ${props.mealCount === 1 ? "måltid loggas" : "måltider loggas"}, en portion var. Du kan ändra mängden i dagboken.`}
            </DialogDescription>
          </div>
          <DialogClose
            render={
              <Button variant="ghost" size="icon-lg" className="size-11" />
            }
          >
            <X aria-hidden className="size-5" />
            <span className="sr-only">Stäng</span>
          </DialogClose>
        </div>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          <DiaryDateField
            value={fields.date}
            today={today}
            onChange={(date) => setFields({ ...fields, date })}
            error={errors.date}
          />
          {props.kind === "entry" && (
            <TextField
              name="portions"
              label="Antal portioner"
              inputMode="decimal"
              autoComplete="off"
              value={fields.portions}
              onChange={(event) =>
                setFields({ ...fields, portions: event.target.value })
              }
              error={errors.portions}
              description="Åt du en halv portion? Skriv 0,5."
            />
          )}
          <SubmitButton pending={pending} pendingText="Loggar …">
            Logga i matdagboken
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}
