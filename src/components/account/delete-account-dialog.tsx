"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { SocialSignInButtons } from "@/components/auth/social-sign-in";
import { PasswordField } from "@/components/forms/password-field";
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
import { SIGN_IN_AGAIN_TO_DELETE } from "@/lib/rules/session-freshness";
import {
  deleteAccountSchema,
  type DeleteAccountInput,
} from "@/lib/schemas/auth";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";
import {
  SOCIAL_PROVIDER_LABELS,
  type SocialProvider,
} from "@/lib/schemas/social-providers";

/**
 * Hur ägaren bekräftar raderingen, bestämt på servern (sidan /konto):
 * - "password": kontot har ett lösenord, som måste skrivas in,
 * - "recent": bara Google/Facebook och inloggad de senaste 10 minuterna,
 * - "reauth": bara Google/Facebook, men inloggningen är äldre. Logga in igen först.
 * Servern kontrollerar samma sak igen i deleteAccount.
 */
export type DeleteConfirmation =
  | { mode: "password" }
  | { mode: "recent" }
  | { mode: "reauth"; providers: SocialProvider[] };

type DeleteAccountDialogProps = { confirmation: DeleteConfirmation };

/**
 * Radera kontot: en knapp som öppnar en bekräftelse. Lösenordet (eller en ny
 * inloggning för konton utan lösenord) krävs, så att en upplåst telefon inte
 * räcker. Går inte att ångra.
 */
export function DeleteAccountDialog({
  confirmation,
}: DeleteAccountDialogProps) {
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
    let input: DeleteAccountInput | Record<string, never> = {};
    if (confirmation.mode === "password") {
      const parsed = deleteAccountSchema.safeParse(
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      if (!parsed.success) {
        setErrors(firstFieldErrors(parsed.error));
        return;
      }
      input = parsed.data;
    }
    setErrors({});

    startTransition(async () => {
      const result = await deleteAccount(input);
      notifyResult(result);
      if (result.ok) {
        setOpen(false);
        router.replace(ROUTES.home);
      } else if (result.error === SIGN_IN_AGAIN_TO_DELETE) {
        // Inloggningen hann bli för gammal: sidan räknar om och visar knapparna.
        router.refresh();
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
        {confirmation.mode === "reauth" ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm">
              Logga in igen med{" "}
              {confirmation.providers
                .map((p) => SOCIAL_PROVIDER_LABELS[p])
                .join(" eller ")}{" "}
              för att bekräfta att det är du. Sedan kan du radera kontot här.
            </p>
            <SocialSignInButtons
              providers={confirmation.providers}
              returnTo={ROUTES.account}
              verb="Logga in igen med"
            />
            <AlertDialogFooter>
              <AlertDialogCancel className="h-11 text-sm font-semibold">
                Avbryt
              </AlertDialogCancel>
            </AlertDialogFooter>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-5"
          >
            {confirmation.mode === "password" && (
              <PasswordField
                name="password"
                label="Ditt lösenord"
                description="Skriv ditt lösenord för att bekräfta."
                autoComplete="current-password"
                required
                error={errors.password}
              />
            )}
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
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
