// Sökningen bland recepten på /recept. Ren funktion: körs i webbläsaren på
// recepten som redan är hämtade, så att träffarna kommer medan man skriver.

/** Det sökningen tittar på i ett recept. */
export type SearchableRecipe = {
  title: string;
  ingredientNames: string[];
};

/** Gemener och ett mellanslag mellan orden, så att "  Kyckling  WOK" = "kyckling wok". */
export function normalizeSearch(text: string): string {
  return text.toLocaleLowerCase("sv-SE").trim().replace(/\s+/g, " ");
}

/**
 * Matchar receptet sökningen? Varje ord i sökningen ska finnas någonstans i
 * titeln eller i en ingrediens ("kyckling ris" hittar en kycklingwok med ris).
 * Delar av ord räknas: "kyckl" hittar "kycklingfilé". Tom sökning = alla.
 */
export function matchesRecipeSearch(
  recipe: SearchableRecipe,
  query: string,
): boolean {
  const words = normalizeSearch(query).split(" ").filter(Boolean);
  if (words.length === 0) {
    return true;
  }
  const haystack = normalizeSearch(
    [recipe.title, ...recipe.ingredientNames].join(" "),
  );
  return words.every((word) => haystack.includes(word));
}

/** Recepten som matchar sökningen, i samma ordning som förut. */
export function searchRecipes<T extends SearchableRecipe>(
  recipes: T[],
  query: string,
): T[] {
  return recipes.filter((recipe) => matchesRecipeSearch(recipe, query));
}
