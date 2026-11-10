"use client";

import { ImageUp, Loader2, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";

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
  removeRecipeImage,
  setRecipeImage,
} from "@/lib/actions/admin-recipe-images";
import { notifyError, notifyResult } from "@/lib/notify";
import { checkRecipeImageFile, uploadErrorMessage } from "@/lib/rules/upload";
import { RECIPE_IMAGE_TYPES } from "@/lib/schemas/upload";
import { useUploadThing } from "@/lib/uploadthing-client";

type RecipeImageUploadProps = {
  recipeId: string;
  recipeTitle: string;
  hasImage: boolean;
};

/**
 * Ladda upp, byt eller ta bort receptets bild. Filen laddas upp till
 * UploadThing direkt från webbläsaren, och sedan kopplar en server action
 * den till receptet. Den gamla bilden raderas på servern.
 */
export function RecipeImageUpload({
  recipeId,
  recipeTitle,
  hasImage,
}: RecipeImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [saving, startTransition] = useTransition();
  const [removeOpen, setRemoveOpen] = useState(false);

  const { startUpload, isUploading } = useUploadThing("recipeImage", {
    onUploadError: (error) => notifyError(uploadErrorMessage(error.code)),
  });

  const busy = isUploading || saving;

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

    // Undefined vid fel – då har onUploadError redan visat en notis.
    const uploaded = await startUpload([file]);
    const key = uploaded?.[0]?.serverData.key;
    if (!key) {
      return;
    }

    startTransition(async () => {
      notifyResult(await setRecipeImage({ recipeId, key }));
    });
  }

  function handleRemove() {
    startTransition(async () => {
      const result = await removeRecipeImage({ recipeId });
      notifyResult(result);
      if (result.ok) {
        setRemoveOpen(false);
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <input
        ref={inputRef}
        type="file"
        accept={RECIPE_IMAGE_TYPES.join(",")}
        onChange={handleFile}
        hidden
      />
      <Button
        type="button"
        variant="outline"
        className="h-11 gap-2 px-4 text-sm font-semibold"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        aria-label={`${hasImage ? "Byt bild" : "Ladda upp bild"} för ${recipeTitle}`}
      >
        {busy ? (
          <Loader2 aria-hidden className="animate-spin" />
        ) : (
          <ImageUp aria-hidden />
        )}
        {isUploading ? "Laddar upp…" : hasImage ? "Byt bild" : "Ladda upp bild"}
      </Button>

      {hasImage && (
        <AlertDialog open={removeOpen} onOpenChange={setRemoveOpen}>
          <AlertDialogTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                className="h-11 gap-2 px-4 text-sm font-semibold"
                disabled={busy}
                aria-label={`Ta bort bilden för ${recipeTitle}`}
              />
            }
          >
            <Trash2 aria-hidden />
            Ta bort
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Ta bort bilden?</AlertDialogTitle>
              <AlertDialogDescription>
                Bilden för ”{recipeTitle}” raderas. Receptet visar sedan
                måltidens bild.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={saving}>Avbryt</AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                disabled={saving}
                onClick={handleRemove}
              >
                Ta bort bilden
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
