import { CalendarDays, Dumbbell, Target } from "lucide-react";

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
      {/* Ikon och rubrik, som Min vecka, Inköpslista och Recept. */}
      <header className="mx-auto flex max-w-3xl flex-col gap-2 px-4 pt-8 sm:px-6 lg:pt-10">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <Dumbbell aria-hidden className="size-9 shrink-0 text-primary" />
          Träningsprogram
        </h1>
        <p className="text-muted-foreground">
          9 upplägg för styrka, muskler, former och kondition
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <p className="mx-auto mb-8 max-w-3xl rounded-xl border border-border-strong bg-surface-2 p-4 text-center">
          <strong className="font-semibold">
            Appen är fortfarande i beta.
          </strong>{" "}
          Fler träningsupplägg kommer senare, och snart kan du också lägga in
          dina egna upplägg på Mitt konto.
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

            {/* Ljus ruta med rosa kant i stället för den mörka: lugnare, och passen syns mer. */}
            <dl className="mx-auto mt-5 grid max-w-4xl gap-4 rounded-xl border border-l-4 border-border border-l-highlight bg-card p-4 text-sm leading-relaxed text-card-foreground shadow-sm sm:p-5 md:grid-cols-2 md:gap-6">
              <div className="flex gap-3">
                <Target
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-highlight"
                />
                <div>
                  <dt className="font-heading font-semibold">Fokus</dt>
                  <dd className="mt-0.5 text-muted-foreground">
                    {program.focus}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <CalendarDays
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-highlight"
                />
                <div>
                  <dt className="font-heading font-semibold">
                    Exempel på veckorytm
                  </dt>
                  <dd className="mt-0.5 text-muted-foreground">
                    {TRAINING_WEEK_RHYTHMS[daysPerWeek]}
                  </dd>
                </div>
              </div>
            </dl>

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
