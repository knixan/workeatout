import { Check, Smartphone } from "lucide-react";
import Link from "next/link";

import { HideInInstalledApp } from "@/components/pwa/hide-in-installed-app";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

// Håll punkterna i linje med Vanliga frågor (faq-section.tsx).
const BENEFITS = [
  "Planera veckan med uträknade recept.",
  "Välj portionsstorlek, så räknas mängder och kcal om efter dig.",
  "Få en färdig inköpslista att bocka av i butiken.",
  "Skapa ditt eget träningsschema.",
  "Logga mat i matdagboken. Bildanalys med AI kräver en egen Gemini-nyckel.",
  "Gratis just nu, utan kortuppgifter.",
];

const memberLink =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 font-heading text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none";

/** "Bli medlem" på startsidan, före Vanliga frågor. Visas bara för utloggade. */
export function MemberSection() {
  return (
    <section
      aria-labelledby="bli-medlem-rubrik"
      className="px-4 pt-4 pb-16 sm:px-6"
    >
      <div className="relative mx-auto max-w-xl overflow-hidden rounded-2xl bg-card p-6 pt-14 text-card-foreground shadow-md sm:p-8 sm:pt-14">
        <span className="absolute top-0 right-0 rounded-bl-2xl bg-primary px-5 py-2 font-heading text-sm font-semibold tracking-wide text-primary-foreground uppercase">
          Medlem
        </span>
        <h2
          id="bli-medlem-rubrik"
          className="font-heading text-2xl font-semibold text-primary md:text-3xl"
        >
          Bli medlem på Workeatout!
        </h2>
        <ul className="mt-6 flex flex-col gap-3">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-start gap-3">
              <Check
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-primary"
              />
              {benefit}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href={ROUTES.signUp}
            className={cn(
              memberLink,
              "bg-primary text-primary-foreground hover:bg-primary-hover",
            )}
          >
            Bli medlem
          </Link>
          <HideInInstalledApp>
            <Link
              href={ROUTES.app}
              className={cn(
                memberLink,
                "bg-highlight text-highlight-foreground hover:bg-highlight-hover",
              )}
            >
              <Smartphone aria-hidden className="size-4 shrink-0" />
              Ladda ner appen
            </Link>
          </HideInInstalledApp>
        </div>
      </div>
    </section>
  );
}
