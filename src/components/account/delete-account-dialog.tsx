"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { TextField } from "@/components/forms/text-field";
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
import { deleteAccount } from "@/lib/actions/account";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";
import {
  deleteAccountSchema,
  type DeleteAccountInput,
} from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";

/**
 * Radera kontot: en knapp som öppnar en bekräftelse. Lösenordet krävs, så att
 * en upplåst telefon inte räcker. Går inte att ångra.
 */
export function DeleteAccountDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<DeleteAccountInput>>({});

  function handleOpenChange(next: boolean) {
    // Dialogen får inte stängas medan kontot raderas.
    if (pending) {
      return;
    }
    setOpen(next);
    if (!next) {
      setErrors({});
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = deleteAccountSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      const result = await deleteAccount(parsed.data);
      notifyResult(result);
      if (result.ok) {
        setOpen(false);
        router.replace(ROUTES.home);
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            variant="destructive"
            className="h-11 w-full text-sm font-semibold"
          />
        }
      >
        Radera mitt konto
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)] gap-5 p-5 data-[size=default]:max-w-sm sm:p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-semibold">
            Radera ditt konto?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">
            Ditt konto, din veckomeny och dina val i inköpslistan raderas för
            alltid. Det går inte att ångra.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-5"
        >
          <TextField
            name="password"
            type="password"
            label="Ditt lösenord"
            description="Skriv ditt lösenord för att bekräfta."
            autoComplete="current-password"
            required
            error={errors.password}
          />
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={pending}
              className="h-11 text-sm font-semibold"
            >
              Avbryt
            </AlertDialogCancel>
            <Button
              type="submit"
              variant="destructive"
              disabled={pending}
              aria-busy={pending || undefined}
              className="h-11 text-sm font-semibold"
            >
              {pending ? "Raderar …" : "Radera kontot"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
