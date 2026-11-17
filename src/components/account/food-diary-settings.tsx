"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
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
import { withdrawFoodDiaryConsent } from "@/lib/actions/food-log";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";

type FoodDiarySettingsProps = {
  /** När samtycket gavs, eller null om matdagboken inte är startad. */
  consentedAt: Date | null;
};

const dateFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/**
 * Matdagboken på /konto: när samtycket gavs, och att ta tillbaka det. Då
 * raderas hela loggen – därför en bekräftelse först.
 */
export function FoodDiarySettings({ consentedAt }: FoodDiarySettingsProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!consentedAt) {
    return (
      <p className="text-sm">
        Matdagboken är inte startad.{" "}
        <Link
          href={ROUTES.diary}
          className="font-medium underline underline-offset-4"
        >
          Läs mer och starta den
        </Link>
      </p>
    );
  }

  function withdraw() {
    startTransition(async () => {
      const result = await withdrawFoodDiaryConsent({ confirm: true });
      notifyResult(result);
      if (result.ok) {
        setOpen(false);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">
        Du gav ditt samtycke {dateFormat.format(consentedAt)}.
      </p>
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          if (!pending) {
            setOpen(next);
          }
        }}
      >
        <AlertDialogTrigger
          render={
            <Button
              variant="outline"
              className="h-11 w-full gap-2 text-sm font-semibold text-destructive"
            />
          }
        >
          <Trash2 aria-hidden className="size-4" />
          Stäng av matdagboken
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base">
              Stäng av matdagboken?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Allt du har loggat raderas direkt, och ditt dagsmål med det. Det
              går inte att ångra. Vill du spara något först kan du ladda ner
              dina uppgifter.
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
              aria-busy={pending || undefined}
              className="h-11 text-sm"
              onClick={withdraw}
            >
              {pending ? "Raderar …" : "Stäng av och radera"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
