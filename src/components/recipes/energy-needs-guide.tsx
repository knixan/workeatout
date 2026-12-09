import { RecipeGuide } from "@/components/recipes/recipe-guide";
import { ENERGY_NEEDS_GUIDE } from "@/components/recipes/recipe-guides-content";

/** "Hur mycket energi behöver du?": riktvärden per mål för kvinnor och män. */
export function EnergyNeedsGuide({ compact }: { compact?: boolean }) {
  const { title, intro, rows, notes, source } = ENERGY_NEEDS_GUIDE;

  return (
    <RecipeGuide title={title} paragraphs={intro} compact={compact}>
      <table className="w-full text-left tabular-nums">
        <caption className="pb-2 text-left text-muted-foreground">
          Ungefärligt antal kcal per dag
        </caption>
        <thead>
          <tr className="border-b border-border-strong">
            <th scope="col" className="py-2 pr-1.5 font-semibold sm:pr-3">
              Mål
            </th>
            <th scope="col" className="px-1.5 py-2 font-semibold sm:px-3">
              Kvinna
            </th>
            <th scope="col" className="py-2 pl-1.5 font-semibold sm:pl-3">
              Man
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ goal, women, men }) => (
            <tr key={goal} className="border-b border-border last:border-0">
              <th scope="row" className="py-2 pr-1.5 font-medium sm:pr-3">
                {goal}
              </th>
              <td className="px-1.5 py-2 whitespace-nowrap sm:px-3">{women}</td>
              <td className="py-2 pl-1.5 whitespace-nowrap sm:pl-3">{men}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="list-disc space-y-2 pl-5">
        {notes.map((note) => (
          <li key={note} className="pl-1">
            {note}
          </li>
        ))}
      </ul>

      <p>
        Källa:{" "}
        <a
          href={source.url}
          className="font-medium text-primary underline underline-offset-4"
        >
          {source.label}
        </a>
        . Riktvärdena ersätter inte råd från dietist eller läkare.
      </p>
    </RecipeGuide>
  );
}
