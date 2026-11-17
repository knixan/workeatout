// Streckkoder (EAN-8, UPC-A, EAN-13 och GTIN-14). Kontrollsiffran fångar de
// flesta felskrivningar innan vi frågar Open Food Facts.

/** Tar bort mellanslag och bindestreck: "73 1086 500470 3" → "7310865004703". */
export function normalizeBarcode(value: string): string {
  return value.replace(/[\s-]/g, "");
}

/**
 * Om koden har 8, 12, 13 eller 14 siffror och rätt kontrollsiffra (den sista).
 * Siffrorna före vägs 3, 1, 3, 1 … räknat från höger.
 */
export function isValidBarcode(code: string): boolean {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) {
    return false;
  }
  const digits = [...code].map(Number);
  const check = digits.pop()!;
  const sum = digits
    .reverse()
    .reduce(
      (total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1),
      0,
    );
  return (10 - (sum % 10)) % 10 === check;
}
