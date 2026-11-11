// Träning: träningsformerna från v1. Programmen är hårdkodade tills de
// planeras på riktigt (#39) – se training-programs.ts. Används av startsidan
// och träningssidan (#34).
import { z } from "zod";

export const TRAINING_FORMS = [
  {
    id: "styrka-puls",
    label: "Styrka & puls",
    description:
      "Vill kombinera styrketräning, parövningar och ett tydligt pulshöjande inslag.",
  },
  {
    id: "muskler-former",
    label: "Muskler & former",
    description:
      "Vill prioritera muskeluppbyggnad, progression och extra träning för rumpa/ben.",
  },
  {
    id: "muskler-kondition",
    label: "Muskler & kondition",
    description:
      "Vill bygga/behålla muskler och samtidigt få in mer planerad kondition.",
  },
] as const;

export type TrainingForm = (typeof TRAINING_FORMS)[number]["id"];

export const TRAINING_FORM_IDS = TRAINING_FORMS.map(({ id }) => id) as [
  TrainingForm,
  ...TrainingForm[],
];

/** Antal träningsdagar per vecka som programmen finns för. */
export const TRAINING_DAY_OPTIONS = [3, 4, 5] as const;

export type TrainingDaysPerWeek = (typeof TRAINING_DAY_OPTIONS)[number];

/**
 * Valet på /traning: `?form=styrka-puls&dagar=4`. Okänt eller saknat värde
 * ger första träningsformen och 3 dagar – sidan visar alltid ett program.
 */
export const trainingSelectionSchema = z.object({
  form: z.enum(TRAINING_FORM_IDS).catch(TRAINING_FORM_IDS[0]),
  dagar: z.coerce
    .number()
    .pipe(z.literal(TRAINING_DAY_OPTIONS))
    .catch(TRAINING_DAY_OPTIONS[0]),
});

export type TrainingSelection = {
  form: TrainingForm;
  daysPerWeek: TrainingDaysPerWeek;
};

/** Tolkar adressens sökparametrar. Kastar aldrig. */
export function parseTrainingSelection(params: {
  form?: string | string[];
  dagar?: string | string[];
}): TrainingSelection {
  const { form, dagar } = trainingSelectionSchema.parse(params);
  return { form, daysPerWeek: dagar };
}
