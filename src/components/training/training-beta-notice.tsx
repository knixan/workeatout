import { Dumbbell, UserRound } from "lucide-react";

import { BetaNotice } from "@/components/recipes/beta-notice";

/**
 * Överst på /traning, före guiden: appen är i beta och fler upplägg kommer.
 * Samma utseende som BetaNotice på /recept: hopfälld från början.
 */
export function TrainingBetaNotice() {
  return (
    <BetaNotice headingId="traning-beta-rubrik">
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
    </BetaNotice>
  );
}
