import {
  formatKcal,
  MACROS,
  macroSegments,
  roundNutrition,
  type Macro,
  type Nutrition,
} from "@/lib/rules/food-log";
import { cn } from "@/lib/utils";

const MACRO_LABELS: Record<Macro, string> = {
  protein: "Protein",
  carbs: "Kolhydrater",
  fat: "Fett",
};

/** Hela klassnamn, så att Tailwind hittar dem. Färgerna finns i globals.css. */
const MACRO_COLORS: Record<Macro, string> = {
  protein: "bg-macro-protein",
  carbs: "bg-macro-carbs",
  fat: "bg-macro-fat",
};

type MacroBarProps = {
  total: Nutrition;
  /** Eget dagsmål: då är hela stapeln målet och resten syns som tomt spår. */
  kcalGoal: number | null;
};

/**
 * Dagens kcal uppdelat på protein, kolhydrater och fett, som en staplad
 * stapel. Förklaringen under har namn och gram i text – färgen är aldrig det
 * enda som säger vad som är vad. Håll musen över en del för dess kcal. Stapeln själv är dekor för skärmläsare.
 */
export function MacroBar({ total, kcalGoal }: MacroBarProps) {
  const segments = macroSegments(total, kcalGoal);
  const grams = roundNutrition(total);

  return (
    <div className="flex flex-col gap-2">
      {(segments.length > 0 || kcalGoal !== null) && (
        <div
          aria-hidden
          className={cn(
            "flex h-3 gap-0.5 overflow-hidden rounded-full",
            kcalGoal !== null && "bg-surface-3",
          )}
        >
          {segments
            .filter((segment) => segment.share > 0)
            .map((segment) => (
              <div
                key={segment.macro}
                title={`${MACRO_LABELS[segment.macro]}: ${formatKcal(segment.kcal)}`}
                className={cn("h-full", MACRO_COLORS[segment.macro])}
                style={{ width: `${segment.share * 100}%` }}
              />
            ))}
        </div>
      )}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground tabular-nums">
        {MACROS.map((macro) => (
          <li key={macro} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn(
                "size-2.5 shrink-0 rounded-full",
                MACRO_COLORS[macro],
              )}
            />
            {MACRO_LABELS[macro]} ca {grams[macro]} g
          </li>
        ))}
      </ul>
    </div>
  );
}
