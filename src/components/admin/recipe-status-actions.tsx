"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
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
import { deleteRecipe, setRecipePublished } from "@/lib/actions/admin-recipes";
import { notifyResult } from "@/lib/notify";

type RecipeStatusActionsProps = {
  recipeId: string;
  title: string;
  published: boolean;
  /** Finns i någon veckomeny – kan då inte raderas, bara avpubliceras. */
  inMenu: boolean;
};

/**
 * Publicera, avpublicera och radera. Ett recept som finns i någons
 * veckomeny raderas aldrig – det avpubliceras, så att ingen meny går sönder.
 * Servern kontrollerar det också.
 */
export function RecipeStatusActions({
  recipeId,
  title,
  published,
  inMenu,
}: RecipeStatusActionsProps) {
  const [pending, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);

  function togglePublished() {
    startTransition(async () => {
      notifyResult(
        await setRecipePublished({ recipeId, published: !published }),
      );
    });
  }

  function handleDelete() {
    startTransition(async () => {
      // Går det bra skickar servern vidare till listan (redirect), och hit
      // kommer koden aldrig. Ett svar betyder att det inte gick.
      const result = await deleteRecipe({ recipeId });
      notifyResult(result);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-medium">
          {published ? "Publicerat" : "Inte publicerat"}
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {published
            ? "Syns på receptsidan och kan läggas i veckomenyer."
            : "Syns bara här i admin. Finns det redan i en veckomeny ligger det kvar där."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-11 gap-2 px-4 text-sm font-semibold"
          disabled={pending}
          onClick={togglePublished}
        >
          {published ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          {published ? "Avpublicera" : "Publicera"}
        </Button>
      </div>

      <div>
        <p className="font-medium">Radera</p>
        {inMenu ? (
          <p className="mt-0.5 text-sm text-muted-foreground">
            Receptet finns i minst en veckomeny och kan inte raderas.
            {published &&
              " Avpublicera det i stället, så syns det inte längre."}
          </p>
        ) : (
          <>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Receptet finns inte i någon veckomeny och kan raderas.
            </p>
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <AlertDialogTrigger
                render={
                  <Button
                    type="button"
                    variant="destructive"
                    className="mt-3 h-11 gap-2 px-4 text-sm font-semibold"
                    disabled={pending}
                  />
                }
              >
                <Trash2 aria-hidden />
                Radera receptet
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Radera receptet?</AlertDialogTitle>
                  <AlertDialogDescription>
                    ”{title}” och dess bild raderas. Det går inte att ångra.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={pending}>
                    Avbryt
                  </AlertDialogCancel>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={pending}
                    onClick={handleDelete}
                  >
                    Radera
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </div>
    </div>
  );
}
