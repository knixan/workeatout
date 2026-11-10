import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { ROUTES } from "@/lib/routes";

type WeekPlaceholderProps = {
  name: string;
};

/** Tillfällig sida efter inloggningen tills "Min vecka" (#29) byggs. */
export function WeekPlaceholder({ name }: WeekPlaceholderProps) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Min vecka</h1>
        <p className="mt-2 text-muted-foreground">
          Hej {name}! Här kommer din veckomeny att visas.
        </p>
      </div>
      {/* Tills navbaren (#16) finns. */}
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href={ROUTES.account}
          className="inline-flex h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
        >
          Mitt konto
        </Link>
        <SignOutButton />
      </div>
    </main>
  );
}
