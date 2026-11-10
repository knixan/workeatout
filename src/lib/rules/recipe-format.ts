// Hur ett recept visas: mängder, enheter och tillagningstid. Rena funktioner –
// används både i receptkorten och på receptsidan (#22).
import { UNIT_LABELS, Unit } from "@/lib/schemas/ingredient";

/** Svenska tal: decimalkomma och högst två decimaler (som kolumnen). */
const amountFormat = new Intl.NumberFormat("sv-SE", {
  maximumFractionDigits: 2,
});

export type IngredientLineInput = {
  name: string;
  unit: Unit;
  /** Mängden som sträng med punkt ("1.5"), som Prismas Decimal ger. Null för efter smak. */
  amount: string | null;
  note: string | null;
};

export type IngredientLine = {
  /** "1,5 dl", "150 g" – null när ingrediensen är efter smak. */
  amount: string | null;
  name: string;
  /** Det som står efter namnet: "efter smak", anteckningen eller båda. */
  detail: string | null;
};

/** "1.5" + dl → "1,5 dl". Efter smak (eller ingen mängd) → null. */
export function formatAmount(amount: string | null, unit: Unit): string | null {
  if (unit === Unit.efter_smak || amount === null) {
    return null;
  }
  const value = Number(amount);
  if (!Number.isFinite(value)) {
    throw new RangeError(`Ogiltig mängd: ${amount}`);
  }
  return `${amountFormat.format(value)} ${UNIT_LABELS[unit]}`;
}

/** En rad i receptets ingredienslista: mängd, namn och det som står efter. */
export function formatIngredientLine(row: IngredientLineInput): IngredientLine {
  const detail = [
    row.unit === Unit.efter_smak ? UNIT_LABELS.efter_smak : null,
    row.note,
  ]
    .filter(Boolean)
    .join(", ");

  return {
    amount: formatAmount(row.amount, row.unit),
    name: row.name,
    detail: detail === "" ? null : detail,
  };
}

/** 10 → "10 min", 60 → "1 h", 75 → "1 h 15 min". */
export function formatPrepTime(minutes: number): string {
  if (!Number.isInteger(minutes) || minutes < 1) {
    throw new RangeError(`Ogiltig tid: ${minutes}`);
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}
