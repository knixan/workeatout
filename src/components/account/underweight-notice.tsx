import Link from "next/link";

import { ROUTES } from "@/lib/routes";

/**
 * Upplysning vid valet av portionsstorlek: den som är underviktig ska inte
 * välja en storlek för att gå ner i vikt eller behålla vikten. Visas för alla,
 * eftersom vi inte sparar (eller frågar efter) längd och vikt. BMI-gränsen är
 * WHO:s för vuxna, samma som i artikeln om att gå upp i vikt.
 */
export function UnderweightNotice() {
  return (
    <div
      role="note"
      className="flex flex-col gap-1 rounded-lg border-l-4 border-highlight bg-surface-2 px-4 py-3 text-sm leading-relaxed"
    >
      <p className="font-semibold">Är ditt BMI under 18,5?</p>
      <p>
        Det räknas som undervikt för vuxna. Då ska du inte äta för att gå ner i
        vikt eller behålla vikten, utan du bör gå upp lite i vikt. Rådgör med
        läkare eller kostspecialist.
      </p>
      <Link
        href={ROUTES.gainWeightArticle}
        className="inline-flex min-h-11 items-center self-start font-medium underline underline-offset-4"
      >
        Läs om att gå upp i vikt på ett hälsosamt sätt
      </Link>
    </div>
  );
}
