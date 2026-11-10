/**
 * Gör en URL-vänlig adress av en titel, som i v1:
 * "Äpple- och kanelgröt med protein" → "apple-och-kanelgrot-med-protein".
 */
export function slugify(title: string): string {
  return (
    title
      .toLocaleLowerCase("sv-SE")
      // Dela upp å/ä/ö/é i bokstav + accent och ta bort accenten.
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  );
}
