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
