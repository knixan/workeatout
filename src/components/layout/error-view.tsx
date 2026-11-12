"use client";

import { Home, RotateCw, TriangleAlert } from "lucide-react";

import {
  STATUS_ACTION_CLASS,
  StatusPage,
} from "@/components/layout/status-page";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { errorDigest } from "@/lib/rules/error-digest";
import { cn } from "@/lib/utils";

type ErrorViewProps = {
  /** Det kastade värdet. Bara felkoden (digest) visas – aldrig meddelandet. */
  error: unknown;
  /** Next:s `retry`: hämtar och renderar sidan igen. */
  retry: () => void;
};

/** Felsidan för error.tsx och global-error.tsx. */
export function ErrorView({ error, retry }: ErrorViewProps) {
  const digest = errorDigest(error);

  return (
    <StatusPage
      icon={TriangleAlert}
      title="Något gick fel"
      actions={
        <>
          <Button
            onClick={() => retry()}
            className={cn(STATUS_ACTION_CLASS, "hover:bg-primary-hover")}
          >
            <RotateCw aria-hidden />
            Försök igen
          </Button>
          {/* En vanlig länk: laddar om allt från början, även layouten. */}
          <a
            href={ROUTES.home}
            className={cn(
              buttonVariants({ variant: "outline" }),
              STATUS_ACTION_CLASS,
            )}
          >
            <Home aria-hidden />
            Till startsidan
          </a>
        </>
      }
    >
      <p>Sidan gick inte att visa just nu. Försök igen om en stund.</p>
      {digest && (
        <p className="mt-3 text-sm">
          Felkod: <span className="font-mono">{digest}</span>
        </p>
      )}
    </StatusPage>
  );
}
