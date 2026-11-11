import { RecipeGuide as Guide } from "@/components/recipes/recipe-guide";
import { TrainingDayCard } from "@/components/training/training-day-card";
import { TrainingFilter } from "@/components/training/training-filter";
import {
  TRAINING_GUIDES,
  TRAINING_NOTE,
  TRAINING_USAGE_GUIDE,
} from "@/components/training/training-guides-content";
import { TRAINING_FORMS, type TrainingSelection } from "@/lib/schemas/training";
import {
  TRAINING_WEEK_RHYTHMS,
  findTrainingProgram,
} from "@/lib/schemas/training-programs";

type TrainingOverviewProps = {
  selected: TrainingSelection;
};

/** /traning: guiden, valet av form och dagar, programmets pass och fler guider (som v1). */
export function TrainingOverview({ selected }: TrainingOverviewProps) {
  const { form, daysPerWeek } = selected;
  const program = findTrainingProgram(form, daysPerWeek);
  const formLabel = TRAINING_FORMS.find(({ id }) => id === form)?.label;

  return (
    <main className="flex-1">
      {/* Mörk i båda lägena, som v1:s sidhuvud. */}
      <header className="bg-nav px-4 py-10 text-center text-nav-foreground sm:px-6 lg:py-14">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Träning
        </h1>
        <p className="mt-3">
          9 upplägg för styrka, muskler, former och kondition
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <p className="mx-auto mb-8 max-w-3xl rounded-xl border border-border-strong bg-surface-2 p-4 text-center">
          De här träningsuppläggen är tillfälliga. Fler upplägg kommer inom
          kort.
        </p>

        <div className="mx-auto mb-8 max-w-3xl">
          <Guide {...TRAINING_USAGE_GUIDE} />
        </div>

        <TrainingFilter selected={selected} />

        {program ? (
          <section aria-labelledby="program-rubrik" className="mt-10">
            <h2
              id="program-rubrik"
              className="text-center font-heading text-3xl font-semibold text-highlight md:text-4xl"
            >
              {formLabel} – {daysPerWeek} dagar/vecka
            </h2>

            <div className="mt-5 space-y-5 rounded-2xl bg-nav p-6 font-heading leading-relaxed text-nav-foreground md:p-10 md:text-lg">
              <p>Fokus: {program.focus}</p>
              <p>Exempel på veckorytm: {TRAINING_WEEK_RHYTHMS[daysPerWeek]}</p>
            </div>

            <ul className="mt-6 grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
              {program.days.map((day) => (
                <li key={day.title}>
                  <TrainingDayCard day={day} />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="mt-10 text-center">Programmet finns inte.</p>
        )}

        <div className="mx-auto mt-12 max-w-3xl space-y-4">
          {TRAINING_GUIDES.map((guide) => (
            <Guide key={guide.title} {...guide} />
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          {TRAINING_NOTE}
        </p>
      </div>
    </main>
  );
}
