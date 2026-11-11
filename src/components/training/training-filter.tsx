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

/**
 * Välj träningsform och dagar i veckan (som v1). Byter man det ena står
 * det andra kvar: /traning?form=muskler-former&dagar=4.
 */
export function TrainingFilter({ selected }: TrainingFilterProps) {
  const { form, daysPerWeek } = selected;

  return (
    <nav
      aria-label="Välj träningsprogram"
      className="flex flex-col items-center gap-5"
    >
      <div>
        <h2
          id="valj-traningsform"
          className="text-center font-heading text-sm font-semibold text-primary"
        >
          Välj träningsform
        </h2>
        <ul
          aria-labelledby="valj-traningsform"
          className="mt-2 flex flex-wrap justify-center gap-2"
        >
          {TRAINING_FORMS.map(({ id, label }) => (
            <li key={id}>
              <FilterChip
                href={trainingForForm(id, daysPerWeek)}
                active={form === id}
              >
                {label}
              </FilterChip>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2
          id="valj-dagar"
          className="text-center font-heading text-sm font-semibold text-primary"
        >
          Dagar i veckan
        </h2>
        <ul
          aria-labelledby="valj-dagar"
          className="mt-2 flex flex-wrap justify-center gap-2"
        >
          {TRAINING_DAY_OPTIONS.map((days) => (
            <li key={days}>
              <FilterChip
                href={trainingForForm(form, days)}
                active={daysPerWeek === days}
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
