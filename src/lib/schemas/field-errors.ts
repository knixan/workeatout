import { z } from "zod";

/** Ett felmeddelande per fält, för att visa under fälten i ett formulär. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Första felet för varje fält från zod. Fel som inte hör till ett fält tas inte med. */
export function firstFieldErrors<T>(error: z.ZodError<T>): FieldErrors<T> {
  const { fieldErrors } = z.flattenError(error);
  const result: FieldErrors<T> = {};
  for (const [field, messages] of Object.entries(fieldErrors) as [
    keyof T,
    string[] | undefined,
  ][]) {
    if (messages?.[0]) {
      result[field] = messages[0];
    }
  }
  return result;
}

/**
 * Felen för raderna i en lista, t.ex. receptets ingredienser: radens index →
 * fält → första felet. `firstFieldErrors` lägger alla radfel på listan.
 */
export function listItemErrors(
  error: z.ZodError,
  list: string,
): Record<number, Record<string, string>> {
  const result: Record<number, Record<string, string>> = {};
  for (const issue of error.issues) {
    const [key, index, field] = issue.path;
    if (key !== list || typeof index !== "number" || field === undefined) {
      continue;
    }
    const row = (result[index] ??= {});
    row[String(field)] ??= issue.message;
  }
  return result;
}

/**
 * Första felet för hela listan – inte för en rad – t.ex. "Lägg till minst
 * en ingrediens".
 */
export function listError(error: z.ZodError, list: string): string | undefined {
  return error.issues.find(
    (issue) => issue.path.length === 1 && issue.path[0] === list,
  )?.message;
}
