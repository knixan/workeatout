"use client";

import { ExternalLink, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";

import { SubmitButton } from "@/components/forms/submit-button";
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
import {
  deleteGeminiKeyAction,
  saveGeminiKeyAction,
} from "@/lib/actions/gemini";
import { withdrawFoodPhotoConsentAction } from "@/lib/actions/food-log";
import { notifyResult } from "@/lib/notify";
import { GEMINI_KEY_URL, geminiKeySchema } from "@/lib/schemas/gemini";

type GeminiKeySettingsProps = {
  /** De fyra sista tecknen i den sparade nyckeln, eller null. */
  lastFour: string | null;
  validatedAt: Date | null;
  /** När samtycket till foto gavs, eller null. */
  photoConsentedAt: Date | null;
};

const dateFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/**
 * Foto i matdagboken på /konto: spara, byta och ta bort den egna
 * Gemini-nyckeln, och ta tillbaka samtycket till foto. Nyckeln visas aldrig
 * igen efter att den sparats – bara de fyra sista tecknen.
 */
export function GeminiKeySettings({
  lastFour,
  validatedAt,
  photoConsentedAt,
}: GeminiKeySettingsProps) {
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = geminiKeySchema.safeParse({ apiKey });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(undefined);
    startTransition(async () => {
      const result = await saveGeminiKeyAction(parsed.data);
      notifyResult(result);
      if (result.ok) {
        setApiKey("");
      } else {
        setError(result.error);
      }
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await deleteGeminiKeyAction({ confirm: true });
      notifyResult(result);
      if (result.ok) {
        setOpen(false);
      }
    });
  }

  function withdrawConsent() {
    startTransition(async () => {
      notifyResult(await withdrawFoodPhotoConsentAction());
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {lastFour ? (
        <p className="text-sm">
          Din nyckel slutar på{" "}
          <span className="font-mono font-medium">…{lastFour}</span>
          {validatedAt && (
            <> och kontrollerades {dateFormat.format(validatedAt)}</>
          )}
          .
        </p>
      ) : (
        <p className="text-sm">
          Du har ingen nyckel sparad. Skapa en gratis i{" "}
          <a
            href={GEMINI_KEY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
          >
            Google AI Studio
            <ExternalLink aria-hidden className="size-3.5" />
          </a>{" "}
          och klistra in den här. Eventuell kostnad står ditt Google-konto för,
          inte Workeatout.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <TextField
          name="apiKey"
          label={lastFour ? "Byt till en ny nyckel" : "Gemini API-nyckel"}
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
          error={error}
          description="Vi kontrollerar nyckeln hos Google och sparar den krypterad. Den visas aldrig igen."
        />
        <SubmitButton pending={pending} pendingText="Kontrollerar …">
          Spara nyckeln
        </SubmitButton>
      </form>

      {lastFour && (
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
            Ta bort nyckeln
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-base">
                Ta bort nyckeln?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm">
                Nyckeln raderas hos oss. Det du redan har loggat ligger kvar.
                Vill du stänga av nyckeln helt gör du det i Google AI Studio.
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
                onClick={remove}
              >
                {pending ? "Tar bort …" : "Ta bort"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {photoConsentedAt && (
        <div className="flex flex-col gap-2 border-t border-divider pt-4">
          <p className="text-sm">
            Du godkände att bilder skickas till Google{" "}
            {dateFormat.format(photoConsentedAt)}.
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            className="h-11 w-full text-sm font-semibold"
            onClick={withdrawConsent}
          >
            Stäng av foto
          </Button>
        </div>
      )}
    </div>
  );
}
