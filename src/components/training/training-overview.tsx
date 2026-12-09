import { ArrowDown, CalendarDays, Dumbbell } from "lucide-react";
import Image from "next/image";

import { RecipeGuide as Guide } from "@/components/recipes/recipe-guide";
import { AddProgramToWeekButton } from "@/components/training/add-program-to-week-button";
import { TrainingBetaNotice } from "@/components/training/training-beta-notice";
import { TrainingDayCard } from "@/components/training/training-day-card";
import { TrainingFilter } from "@/components/training/training-filter";
import { TRAINING_FORM_IMAGES } from "@/components/training/training-images";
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
import { cn } from "@/lib/utils";

type TrainingOverviewProps = {
  selected: TrainingSelection;
  /** Inloggad: antal moment i träningsschemat (för Lägg i min vecka). null = utloggad. */
  exerciseCount: number | null;
};

/** /traning: guiden, valet av form och dagar, programmets pass och fler guider (som v1). */
export function TrainingOverview({
  selected,
  exerciseCount,
}: TrainingOverviewProps) {
  const { form, daysPerWeek } = selected;
  const program = findTrainingProgram(form, daysPerWeek);
  const formLabel = TRAINING_FORMS.find(({ id }) => id === form)?.label;
  const image = TRAINING_FORM_IMAGES[form];

  return (
    <main className="flex-1">
      {/* Ikon och rubrik, som Min vecka, Inköpslista och Recept. */}
      <header className="mx-auto flex max-w-5xl flex-col gap-2 px-4 pt-4 sm:px-6 sm:pt-8 lg:pt-10">
        <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
          <Dumbbell aria-hidden className="size-9 shrink-0 text-primary" />
          Träningsprogram
        </h1>
        <p className="hidden text-muted-foreground sm:block">
          9 upplägg för styrka, muskler, former och kondition
        </p>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-3 pb-6 sm:px-6 sm:py-8 lg:py-10">
        <div className="mb-3 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 has-[details[open]]:grid-cols-1 sm:mb-10 sm:flex sm:flex-col sm:items-stretch sm:gap-6">
          <TrainingBetaNotice />
          <Guide {...TRAINING_USAGE_GUIDE} compact />
        </div>

        <TrainingFilter selected={selected} />

        {program ? (
          <section aria-labelledby="program-rubrik" className="mt-4 sm:mt-10">
            {/* På små skärmar ligger bilden bredvid rubriken. */}
            <div className="relative overflow-hidden rounded-3xl bg-surface-2 shadow-md">
              <div className="absolute top-3 right-3 size-20 overflow-hidden rounded-xl sm:relative sm:top-auto sm:right-auto sm:aspect-16/9 sm:size-auto sm:rounded-none md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-3/5">
                <Image
                  src={image.src}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1152px) 690px, (min-width: 768px) 60vw, (min-width: 640px) 100vw, 80px"
                  className="object-cover"
                  style={{ objectPosition: image.position }}
                />
                <div
                  aria-hidden
                  className="absolute inset-0 hidden bg-linear-to-t from-surface-2 via-transparent to-transparent sm:block md:bg-linear-to-r md:via-surface-2/40"
                />
              </div>

              <div className="relative p-3 sm:px-8 sm:pt-2 sm:pb-8 md:max-w-[55%] md:py-12 lg:px-12">
                <h2
                  id="program-rubrik"
                  className="min-h-20 pr-24 font-heading text-xl leading-tight font-semibold wrap-anywhere sm:min-h-0 sm:pr-0 sm:text-3xl md:text-4xl lg:text-5xl"
                >
                  {formLabel}
                  <span className="hidden sm:inline">&nbsp;–</span>
                  <span className="block text-primary max-sm:text-base">
                    {daysPerWeek} dagar/vecka
                  </span>
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed sm:mt-4 sm:text-base">
                  {program.focus}
                </p>
                <p className="mt-2 flex max-w-md gap-2 text-sm text-muted-foreground sm:mt-4 sm:gap-2.5">
                  <CalendarDays
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-highlight"
                  />
                  <span>
                    <span className="font-semibold text-foreground">
                      Veckorytm:
                    </span>{" "}
                    {TRAINING_WEEK_RHYTHMS[daysPerWeek]}
                  </span>
                </p>
                <div
                  className={cn(
                    "mt-3 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-start sm:gap-3",
                    exerciseCount !== null &&
                      "max-sm:min-[360px]:flex-row max-sm:min-[360px]:flex-wrap max-sm:min-[360px]:[&>*]:grow max-sm:[&>button]:px-3 max-sm:min-[360px]:[&>button]:w-auto",
                  )}
                >
                  <AddProgramToWeekButton
                    program={program}
                    programName={`${formLabel}, ${daysPerWeek} dagar/vecka`}
                    exerciseCount={exerciseCount}
                  />
                  <a
                    href="#pass"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border-strong bg-card px-3 font-heading text-sm font-semibold text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2 focus-visible:outline-none sm:rounded-full sm:border-0 sm:bg-primary sm:px-6 sm:text-primary-foreground sm:shadow-sm sm:hover:bg-primary-hover"
                  >
                    Visa passen
                    <ArrowDown aria-hidden className="size-4" />
                  </a>
                </div>
              </div>
            </div>

            <ul
              id="pass"
              aria-label="Passen"
              className="relative mt-3 grid scroll-mt-24 gap-2 sm:mt-6 sm:gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {program.days.map((day) => (
                <li key={day.title} className="flex">
                  <TrainingDayCard day={day} />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="mt-10 text-center">Programmet finns inte.</p>
        )}

        <div className="mt-12 grid items-start gap-4 md:grid-cols-2">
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
