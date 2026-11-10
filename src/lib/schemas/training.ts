// Träning: träningsformerna från v1. Programmen är hårdkodade tills de
// planeras på riktigt (#34, #39). Används av startsidan och träningssidorna.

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

/** Antal träningsdagar per vecka som programmen finns för. */
export const TRAINING_DAY_OPTIONS = [3, 4, 5] as const;
