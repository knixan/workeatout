import { UserPlus } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib/routes";
import { withReturnTo } from "@/lib/rules/return-to";

/**
 * Överst på /recept för den som inte är inloggad: bli medlem för att välja
 * portionsstorlek (#69). Utloggade ser recepten i storlek Smal, som de är sparade.
 */
export function MemberPortionBanner() {
  return (
    <section
      aria-labelledby="bli-medlem-rubrik"
      className="rounded-2xl border border-secondary bg-card p-3 text-card-foreground shadow-md sm:p-5"
    >
      <h2
        id="bli-medlem-rubrik"
        className="flex items-center gap-2 font-heading text-base leading-snug font-semibold sm:text-lg sm:leading-normal"
      >
        <UserPlus aria-hidden className="size-5 shrink-0 text-secondary" />
        Bli medlem för att ställa in rätt plan för recepten
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Som medlem väljer du den portionsstorlek som passar dig. Då räknas
        mängder och kcal om i recepten, i veckomenyn och i inköpslistan. Det är
        gratis just nu.
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-4 sm:flex">
        <Link
          href={ROUTES.signUp}
          className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          Bli medlem
        </Link>
        <Link
          href={withReturnTo(ROUTES.signIn, ROUTES.recipes)}
          className="inline-flex h-11 items-center justify-center rounded-md border border-border-strong px-5 text-sm font-semibold transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Logga in
        </Link>
      </div>
    </section>
  );
}
