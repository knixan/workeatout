import { Dumbbell, UserRound } from "lucide-react";

/**
 * Överst på /traning, före guiden: appen är i beta och fler upplägg kommer.
 * Samma utseende som BetaNotice på /recept.
 */
export function TrainingBetaNotice() {
  return (
    <aside
      aria-labelledby="traning-beta-rubrik"
      className="rounded-2xl border border-highlight bg-card p-4 text-sm text-card-foreground shadow-md sm:p-5"
    >
      <h2
        id="traning-beta-rubrik"
        className="flex flex-wrap items-center gap-2 font-heading text-base font-semibold"
      >
        <span className="rounded-full bg-highlight px-2.5 py-0.5 text-xs font-semibold tracking-wide text-highlight-foreground uppercase">
          Beta
        </span>
        Workeatout är fortfarande i beta
      </h2>
      <p className="mt-2 text-muted-foreground">
        Appen går att använda fullt ut, men vi bygger vidare på den. Saker kan
        ändras och det kan finnas fel.
      </p>
      <p className="mt-3 flex items-start gap-2 font-bold text-highlight">
        <Dumbbell aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span>Fler träningsupplägg kommer senare.</span>
      </p>
      <p className="mt-3 flex items-start gap-2 italic">
        <UserRound
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-secondary"
        />
        <span>
          Snart kan du också lägga in dina egna upplägg på Mitt konto.
        </span>
      </p>
    </aside>
  );
}
