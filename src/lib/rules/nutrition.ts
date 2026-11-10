/**
 * Ett näringsvärde i v1 är ett tal eller ett intervall, t.ex. [370, 390].
 * Enligt beslutet i #6 sparas ett ca-värde per fält (heltal): intervallet blir
 * mittvärdet, avrundat uppåt vid ,5 (217,5 → 218).
 */
export function nutritionMidpoint(low: number, high: number): number {
  if (!Number.isFinite(low) || !Number.isFinite(high) || low > high) {
    throw new RangeError(`Ogiltigt intervall: ${low}–${high}`);
  }
  return Math.round((low + high) / 2);
}
