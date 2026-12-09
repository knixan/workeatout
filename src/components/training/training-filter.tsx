import { FilterChip } from "@/components/layout/filter-chip";
import { trainingForForm } from "@/lib/routes";
import {
  TRAINING_DAY_OPTIONS,
  TRAINING_FORMS,
  type TrainingSelection,
} from "@/lib/schemas/training";

type TrainingFilterProps = {
  selected: TrainingSelection;
};

const mobileChipClass =
  "max-sm:h-full max-sm:min-h-11 max-sm:w-full max-sm:justify-center max-sm:px-2 max-sm:text-center max-sm:leading-tight max-sm:[&>svg]:hidden";

/**
 * Välj träningsform och dagar i veckan (som v1). Byter man det ena står
 * det andra kvar: /traning?form=muskler-former&dagar=4.
 */
export function TrainingFilter({ selected }: TrainingFilterProps) {
  const { form, daysPerWeek } = selected;

  return (
    <nav
      aria-label="Välj träningsprogram"
      className="flex flex-col gap-3 sm:flex-row sm:gap-10"
    >
      <div>
        <h2
          id="valj-traningsform"
          className="font-heading text-sm font-semibold text-primary"
        >
          <span className="sm:hidden">Träningsform</span>
          <span className="hidden sm:inline">Välj träningsform</span>
        </h2>
        <ul
          aria-labelledby="valj-traningsform"
          className="mt-1 grid grid-cols-3 gap-1.5 sm:mt-2 sm:flex sm:flex-wrap sm:gap-2"
        >
          {TRAINING_FORMS.map(({ id, label }) => (
            <li key={id}>
              <FilterChip
                href={trainingForForm(id, daysPerWeek)}
                active={form === id}
                className={mobileChipClass}
              >
                <span className="min-w-0 wrap-anywhere">{label}</span>
              </FilterChip>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2
          id="valj-dagar"
          className="font-heading text-sm font-semibold text-primary"
        >
          Dagar i veckan
        </h2>
        <ul
          aria-labelledby="valj-dagar"
          className="mt-1 grid grid-cols-3 gap-1.5 sm:mt-2 sm:flex sm:flex-wrap sm:gap-2"
        >
          {TRAINING_DAY_OPTIONS.map((days) => (
            <li key={days}>
              <FilterChip
                href={trainingForForm(form, days)}
                active={daysPerWeek === days}
                className={mobileChipClass}
              >
                {days} dagar
              </FilterChip>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
