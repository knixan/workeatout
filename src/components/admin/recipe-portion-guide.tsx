import { RecipeGuide } from "@/components/recipes/recipe-guide";
import { kcalSpanText, type MealKcalSpans } from "@/lib/rules/day-kcal";
import { STANDARD_DAY_KCAL } from "@/lib/schemas/portion";
import { MEALS, MEAL_LABELS, type Meal } from "@/lib/schemas/recipe";

/**
 * Riktlinjen för en standardportion (#67). Mängderna utgår från seed-datan
 * (lunch/middag, 31 recept, 2026-11-12). Kcal-spannen räknas i stället från
 * de publicerade recepten, så att de följer med när recepten ändras.
 */
export const PORTION_GUIDE = {
  title: "Så fyller du i ett recept",
  paragraphs: [
    `Ingredienserna anges för 1 standardportion. Det är portionen som visas för alla, och en dag med alla måltider ger i snitt ca ${new Intl.NumberFormat("sv-SE").format(STANDARD_DAY_KCAL)} kcal. Större portioner räknas fram från den.`,
    "Utgå från riktlinjerna nedan, så hamnar nya recept i samma nivå som de som redan finns. Alla värden är ungefärliga.",
  ],
  portionCaption: "Lunch/middag, mängd per portion",
  portionRows: [
    { part: "Kött/fisk", amount: "ca 100–120 g rå vikt" },
    {
      part: "Kolhydrat (ris, quinoa, pasta, bönpasta)",
      amount: "ca 30–50 g torr vikt",
    },
    { part: "… eller potatis/sötpotatis", amount: "ca 150–200 g rå vikt" },
    { part: "Grönsaker/sallad", amount: "ca 150–250 g" },
  ],
  kcalCaption: "Kcal per portion bland de publicerade recepten",
  /** Kall sås anges för hela satsen, inte per portion. */
  kcalNotes: { kall_sas: "hela satsen" } as Partial<Record<Meal, string>>,
} as const;

type RecipePortionGuideProps = {
  spans: MealKcalSpans;
};

/** Hopfällbar guide överst i receptformuläret i admin. */
export function RecipePortionGuide({ spans }: RecipePortionGuideProps) {
  const { title, paragraphs, portionCaption, portionRows, kcalCaption } =
    PORTION_GUIDE;
  const kcalRows = MEALS.flatMap((meal) => {
    const span = spans[meal];
    return span ? [{ meal, span }] : [];
  });

  return (
    <RecipeGuide title={title} paragraphs={paragraphs}>
      <table className="w-full text-left tabular-nums">
        <caption className="pb-2 text-left text-muted-foreground">
          {portionCaption}
        </caption>
        <thead>
          <tr className="border-b border-border-strong">
            <th scope="col" className="py-2 pr-3 font-semibold">
              Del
            </th>
            <th scope="col" className="py-2 pl-3 font-semibold">
              Standardportion
            </th>
          </tr>
        </thead>
        <tbody>
          {portionRows.map(({ part, amount }) => (
            <tr key={part} className="border-b border-border last:border-0">
              <th scope="row" className="py-2 pr-3 font-medium">
                {part}
              </th>
              <td className="py-2 pl-3">{amount}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {kcalRows.length > 0 && (
        <table className="w-full text-left tabular-nums">
          <caption className="pb-2 text-left text-muted-foreground">
            {kcalCaption}
          </caption>
          <thead>
            <tr className="border-b border-border-strong">
              <th scope="col" className="py-2 pr-3 font-semibold">
                Måltid
              </th>
              <th scope="col" className="py-2 pl-3 font-semibold">
                Kcal
              </th>
            </tr>
          </thead>
          <tbody>
            {kcalRows.map(({ meal, span }) => {
              const note = PORTION_GUIDE.kcalNotes[meal];
              return (
                <tr key={meal} className="border-b border-border last:border-0">
                  <th scope="row" className="py-2 pr-3 font-medium">
                    {MEAL_LABELS[meal]}
                    {note && (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        ({note})
                      </span>
                    )}
                  </th>
                  <td className="py-2 pl-3 whitespace-nowrap">
                    {kcalSpanText(span)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </RecipeGuide>
  );
}
