import { CalendarPlus } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib/routes";

type AddToWeekButtonProps = {
  signedIn: boolean;
};

const buttonClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-highlight px-6 font-heading text-sm font-semibold text-highlight-foreground transition-colors hover:bg-highlight-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:w-auto";

/**
 * **Lägg i veckan** för inloggade, annars en väg till att bli medlem.
 * Än så länge leder knappen till Min vecka – väljaren för dag och måltid
 * kommer i #28.
 */
export function AddToWeekButton({ signedIn }: AddToWeekButtonProps) {
  if (signedIn) {
    return (
      <Link href={ROUTES.week} className={buttonClass}>
        <CalendarPlus aria-hidden className="size-5" />
        Lägg i veckan
      </Link>
    );
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <Link href={ROUTES.signUp} className={buttonClass}>
        Bli medlem och planera veckan
      </Link>
      <p className="text-center text-sm text-muted-foreground sm:text-left">
        Redan medlem?{" "}
        <Link
          href={ROUTES.signIn}
          className="font-medium text-primary underline underline-offset-4"
        >
          Logga in
        </Link>
      </p>
    </div>
  );
}
