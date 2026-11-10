// Sökningen när admin väljer en ingrediens till ett recept. Den visar också
// liknande namn, så att "tomater" hittar "tomat" innan admin skapar en ny –
// en nästan-dubblett delar upp inköpslistan på två rader. Ren funktion.
import { normalizeIngredientName } from "@/lib/schemas/ingredient";

export type IngredientMatches<T> = {
  /** Ingrediensen med exakt det namnet, om den finns. */
  exact: T | null;
  /** Namn som innehåller sökningen – de som börjar med den först. */
  matches: T[];
  /** Liknande namn som inte innehåller sökningen, t.ex. "tomat" för "tomater". */
  similar: T[];
  /** Sökningen, normaliserad. Tom = ingen sökning (alla i `matches`). */
  query: string;
};

/** Svensk ordning, så att Å, Ä och Ö hamnar sist. */
const byName = new Intl.Collator("sv-SE").compare;

/** Sökningar kortare än så här jämförs inte som "liknande" – det blir för många träffar. */
const SIMILAR_MIN_LENGTH = 3;

/** Vanliga böjningar som tas bort innan namnen jämförs: tomater → tomat. */
const ENDINGS = ["arna", "erna", "orna", "ar", "er", "or", "na", "en", "et"];

function stem(name: string): string {
  for (const ending of ENDINGS) {
    // Stammen ska vara minst fyra bokstäver, annars blir "ost" av "osten" fel.
    if (name.endsWith(ending) && name.length - ending.length >= 4) {
      return name.slice(0, -ending.length);
    }
  }
  return name;
}

function commonPrefixLength(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) {
    i++;
  }
  return i;
}

/** Antal ändringar (lägg till, ta bort, byt bokstav) från a till b. */
export function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

/**
 * Två normaliserade namn som troligen är samma ingrediens (eller nästan):
 * - det ena finns i det andra ("tomat" i "tomater", "ost" i "fetaost"),
 * - samma stam ("bananer" och "banan"),
 * - samma utan mellanslag och bindestreck ("röd lök" och "rödlök"),
 * - samma början: minst fem bokstäver och halva ordet ("kycklingbröst" och
 *   "kycklingfilé"), eller tre bokstäver och tre fjärdedelar ("bönor", "böna"),
 * - ett stavfel ("yoghurt" och "yogurt": en ändring, två i längre ord).
 */
export function isSimilarName(a: string, b: string): boolean {
  if (a === b) {
    return true;
  }
  const shortest = Math.min(a.length, b.length);
  if (shortest < SIMILAR_MIN_LENGTH) {
    return false;
  }
  if (a.includes(b) || b.includes(a)) {
    return true;
  }

  const stemA = stem(a);
  const stemB = stem(b);
  if (stemA === stemB || a.includes(stemB) || b.includes(stemA)) {
    return true;
  }

  const compact = (name: string) => name.replace(/[\s-]/g, "");
  if (compact(a) === compact(b)) {
    return true;
  }

  // Långa ord: samma förled ("kyckling…"). Korta ord: nästan hela ordet ("bön…").
  const prefix = commonPrefixLength(a, b);
  if (
    (prefix >= 5 && prefix >= shortest / 2) ||
    (prefix >= 3 && prefix >= shortest * 0.75)
  ) {
    return true;
  }

  const maxEdits = shortest <= 5 ? 1 : 2;
  return editDistance(a, b) <= maxEdits;
}

/**
 * Ingredienserna som matchar en sökning: exakt träff, namn som innehåller
 * sökningen och liknande namn. Utan sökning: alla, i namnordning.
 */
export function matchIngredients<T extends { name: string }>(
  search: string,
  ingredients: readonly T[],
): IngredientMatches<T> {
  const query = normalizeIngredientName(search);
  const sorted = [...ingredients].sort((a, b) => byName(a.name, b.name));

  if (query === "") {
    return { exact: null, matches: sorted, similar: [], query };
  }

  let exact: T | null = null;
  const starts: T[] = [];
  const contains: T[] = [];
  const similar: T[] = [];

  for (const ingredient of sorted) {
    const { name } = ingredient;
    if (name === query) {
      exact = ingredient;
    } else if (name.startsWith(query)) {
      starts.push(ingredient);
    } else if (name.includes(query)) {
      contains.push(ingredient);
    } else if (
      query.length >= SIMILAR_MIN_LENGTH &&
      isSimilarName(query, name)
    ) {
      similar.push(ingredient);
    }
  }

  return { exact, matches: [...starts, ...contains], similar, query };
}
