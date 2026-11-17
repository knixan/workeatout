// Sökningen bland livsmedlen (#59). Databasen hittar namnen som innehåller
// alla orden – den här regeln sorterar dem, så att det man troligen menar
// hamnar överst: "mjölk" ger Mjölk före Chokladmjölk.

/** Orden i sökningen, gemener och utan dubbla mellanslag. */
export function searchWords(query: string): string[] {
  return query.toLocaleLowerCase("sv-SE").split(/\s+/).filter(Boolean);
}

/**
 * Hur bra namnet matchar, lägre är bättre:
 * 0 – namnet börjar med sökningen, 1 – ett ord börjar med första ordet,
 * 2 – första ordet finns någonstans, 3 – resten.
 */
export function matchRank(name: string, query: string): number {
  const lower = name.toLocaleLowerCase("sv-SE");
  const words = searchWords(query);
  if (words.length === 0) {
    return 3;
  }
  if (lower.startsWith(words.join(" "))) {
    return 0;
  }
  const [first] = words;
  if (lower.split(/[\s,()/-]+/).some((word) => word.startsWith(first))) {
    return 1;
  }
  return lower.includes(first) ? 2 : 3;
}

/** Träffarna i ordning: bäst match, sedan kortast namn, sedan bokstavsordning. */
export function rankFoods<F extends { name: string }>(
  foods: readonly F[],
  query: string,
): F[] {
  return [...foods].sort(
    (a, b) =>
      matchRank(a.name, query) - matchRank(b.name, query) ||
      a.name.length - b.name.length ||
      a.name.localeCompare(b.name, "sv"),
  );
}
