// Den stora rosa knappen på receptet (Lägg i veckan / Bli medlem). En egen fil
// utan "use client": en sträng som exporteras från en klientfil blir en
// klientreferens i serverkomponenter, inte strängen.
export const addToWeekButtonClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-highlight px-6 font-heading text-sm font-semibold text-highlight-foreground transition-colors hover:bg-highlight-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:opacity-50 sm:w-auto";
