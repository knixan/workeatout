import { RecipeGuide } from "@/components/recipes/recipe-guide";
import { ENERGY_NEEDS_GUIDE } from "@/components/recipes/recipe-guides-content";

/** "Hur mycket energi behöver du?": riktvärden per mål för kvinnor och män. */
export function EnergyNeedsGuide() {
  const { title, intro, rows, notes, source } = ENERGY_NEEDS_GUIDE;

  return (
    <RecipeGuide title={title} paragraphs={intro}>
      <table className="w-full text-left tabular-nums">
        <caption className="pb-2 text-left text-muted-foreground">
          Ungefärligt antal kcal per dag
        </caption>
        <thead>
          <tr className="border-b border-border-strong">
            <th scope="col" className="py-2 pr-3 font-semibold">
              Mål
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Kvinna
            </th>
            <th scope="col" className="py-2 pl-3 font-semibold">
              Man
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ goal, women, men }) => (
            <tr key={goal} className="border-b border-border last:border-0">
              <th scope="row" className="py-2 pr-3 font-medium">
                {goal}
              </th>
              <td className="px-3 py-2 whitespace-nowrap">{women}</td>
              <td className="py-2 pl-3 whitespace-nowrap">{men}</td>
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
        Bakgrunden finns i{" "}
        <a
          href={source.url}
          className="font-medium text-primary underline underline-offset-4"
        >
          {source.label}
        </a>
        . Riktvärdena är ungefärliga och ersätter inte råd från dietist eller
        läkare.
      </p>
    </RecipeGuide>
  );
}
