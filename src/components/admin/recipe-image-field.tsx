"use client";

import { ImageOff, ImageUp, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useId, useRef } from "react";

import { MEAL_IMAGES } from "@/components/recipes/meal-images";
import { Button } from "@/components/ui/button";
import { discardRecipeImage } from "@/lib/actions/admin-recipe-images";
import { notifyError } from "@/lib/notify";
import {
  checkRecipeImageFile,
  skipImageOptimization,
  uploadErrorMessage,
} from "@/lib/rules/upload";
import type { Meal } from "@/lib/schemas/recipe";
import { RECIPE_IMAGE_HINT, RECIPE_IMAGE_TYPES } from "@/lib/schemas/upload";
import { useUploadThing } from "@/lib/uploadthing-client";

export type RecipeImageValue = { key: string; url: string } | null;

type RecipeImageFieldProps = {
  /** Bilden i formuläret just nu – sparad eller nyss uppladdad. */
  value: RecipeImageValue;
  /** Bilden som är sparad på receptet (null för ett nytt recept). */
  savedKey: string | null;
  onChange: (value: RecipeImageValue) => void;
  /** Måltiden som är vald – dess bild visas när receptet saknar egen. */
  meal: Meal | null;
  /** Formuläret sparas – knapparna väntar. */
  disabled?: boolean;
  /** Formuläret får inte sparas medan bilden laddas upp. */
  onUploadingChange: (uploading: boolean) => void;
};

/**
 * Receptets bild i receptformuläret. Filen laddas upp till UploadThing direkt
 * när den väljs, så att admin ser bilden bredvid receptet – men den kopplas
 * till receptet först när formuläret sparas. En uppladdad bild som byts ut
 * eller tas bort innan dess raderas direkt.
 */
export function RecipeImageField({
  value,
  savedKey,
  onChange,
  meal,
  disabled,
  onUploadingChange,
}: RecipeImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const hintId = useId();

  const { startUpload, isUploading } = useUploadThing("recipeImage", {
    onUploadError: (error) => notifyError(uploadErrorMessage(error.code)),
  });

  const busy = isUploading || disabled;

  /** Släpper bilden i formuläret om den inte är sparad på receptet. */
  function discardUnsaved() {
    if (value && value.key !== savedKey) {
      // Svaret behövs inte – en fil som blir kvar städas bort senare.
      void discardRecipeImage({ key: value.key });
    }
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Samma fil ska kunna väljas igen efter ett fel.
    event.target.value = "";
    if (!file) {
      return;
    }

    const error = checkRecipeImageFile(file);
    if (error) {
      notifyError(error);
      return;
    }

    onUploadingChange(true);
    try {
      // Undefined vid fel – då har onUploadError redan visat en notis.
      const uploaded = (await startUpload([file]))?.[0];
      if (!uploaded) {
        return;
      }
      discardUnsaved();
      onChange({ key: uploaded.serverData.key, url: uploaded.ufsUrl });
    } finally {
      onUploadingChange(false);
    }
  }

  function handleRemove() {
    discardUnsaved();
    onChange(null);
  }

  const preview = value?.url ?? (meal ? MEAL_IMAGES[meal].src : null);
  const unsaved = (value?.key ?? null) !== savedKey;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="font-heading text-lg font-semibold">
        Bild
      </h2>
      <p id={hintId} className="text-sm text-muted-foreground">
        {RECIPE_IMAGE_HINT}. Utan egen bild visas måltidens bild.
      </p>

      <div className="relative mt-3 aspect-video w-full max-w-md overflow-hidden rounded-lg bg-surface-3">
        {preview ? (
          <Image
            src={preview}
            alt=""
            fill
            unoptimized={skipImageOptimization(preview)}
            sizes="(min-width: 768px) 448px, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-sm text-muted-foreground">
            <ImageOff aria-hidden className="size-6" />
            Ingen bild – välj en måltid eller ladda upp en egen
          </div>
        )}
        {!value && preview && (
          <span className="absolute bottom-2 left-2 rounded-md bg-background px-2 py-1 text-xs font-medium">
            Måltidens bild
          </span>
        )}
      </div>

      {unsaved && (
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          {value
            ? "Bilden sparas när du sparar receptet."
            : "Bilden tas bort när du sparar receptet."}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={RECIPE_IMAGE_TYPES.join(",")}
        onChange={handleFile}
        hidden
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-11 gap-2 px-4 text-sm font-semibold"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          aria-describedby={hintId}
        >
          {isUploading ? (
            <Loader2 aria-hidden className="animate-spin" />
          ) : (
            <ImageUp aria-hidden />
          )}
          {isUploading ? "Laddar upp…" : value ? "Byt bild" : "Ladda upp bild"}
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            className="h-11 gap-2 px-4 text-sm font-semibold"
            disabled={busy}
            onClick={handleRemove}
          >
            <Trash2 aria-hidden />
            Ta bort bilden
          </Button>
        )}
      </div>
    </section>
  );
}
