"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

type RecipeDialogProps = {
  title: string;
  children: ReactNode;
};

/**
 * Receptet ovanpå listan. Visas av den uppfångade routen
 * (app/(public)/recept/@modal/(.)[slug]) när man klickar på ett kort – adressen
 * är då /recept/<slug>. Att stänga = gå tillbaka i historiken, så att adressen
 * blir listans igen (med filtret) och bakåtknappen i mobilen också stänger.
 * I mobilen glider den upp underifrån som ett ark, på större skärm är den centrerad.
 */
export function RecipeDialog({ title, children }: RecipeDialogProps) {
  const router = useRouter();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          router.back();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] gap-0 overflow-y-auto p-0 text-sm max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none sm:max-w-2xl max-sm:data-open:slide-in-from-bottom-10"
      >
        {/* Rubrik och stängknapp ligger kvar överst när man scrollar receptet. */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-2 border-b border-divider bg-popover py-2 pr-2 pl-4 sm:pl-6">
          <DialogTitle className="py-2 font-heading text-xl leading-snug font-semibold sm:text-2xl">
            {title}
          </DialogTitle>
          <DialogClose
            render={
              <Button variant="ghost" size="icon-lg" className="size-11" />
            }
          >
            <X aria-hidden className="size-5" />
            <span className="sr-only">Stäng</span>
          </DialogClose>
        </div>
        <div className="px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
