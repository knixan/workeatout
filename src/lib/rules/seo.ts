// Det sökmotorerna läser: vilka sidor som får indexeras, sitemapens sidor och
// receptens strukturerade data (schema.org/Recipe). Rena funktioner med tester.
import { formatIngredientLine } from "@/lib/rules/recipe-format";
import { ROUTES } from "@/lib/routes";
import type { IngredientLineInput } from "@/lib/rules/recipe-format";
import { MEAL_LABELS, type Meal } from "@/lib/schemas/recipe";

/**
 * Inloggade delar och API:t. Där finns inget att hitta för en sökmotor –
 * och proxy.ts skickar ändå vidare till inloggningen.
 */
export const DISALLOWED_PATHS = [
  ROUTES.admin,
  ROUTES.week,
  ROUTES.shoppingList,
  ROUTES.diary,
  ROUTES.account,
  "/api/",
] as const;

/** Publika sidor med eget innehåll, i sitemapen. Recepten läggs till från databasen. */
export const SITEMAP_PATHS = [
  { path: ROUTES.home, priority: 1, changeFrequency: "weekly" },
  { path: ROUTES.recipes, priority: 0.9, changeFrequency: "weekly" },
  { path: ROUTES.training, priority: 0.8, changeFrequency: "monthly" },
  { path: ROUTES.kcalArticle, priority: 0.7, changeFrequency: "yearly" },
  { path: ROUTES.trainingArticle, priority: 0.7, changeFrequency: "yearly" },
  { path: ROUTES.loseWeightArticle, priority: 0.7, changeFrequency: "yearly" },
  { path: ROUTES.gainWeightArticle, priority: 0.7, changeFrequency: "yearly" },
  {
    path: ROUTES.maintainWeightArticle,
    priority: 0.7,
    changeFrequency: "yearly",
  },
  {
    path: ROUTES.weightHealthArticle,
    priority: 0.7,
    changeFrequency: "yearly",
  },
  { path: ROUTES.signUp, priority: 0.5, changeFrequency: "yearly" },
  { path: ROUTES.app, priority: 0.4, changeFrequency: "monthly" },
  { path: ROUTES.privacy, priority: 0.2, changeFrequency: "yearly" },
  { path: ROUTES.terms, priority: 0.2, changeFrequency: "yearly" },
] as const;

/**
 * Sajtens riktiga adress, den sökmotorerna ska visa: canonical, sitemap,
 * robots, Open Graph och receptens strukturerade data. Ett fast värde i
 * stället för BETTER_AUTH_URL, så att vercel.app-adressen och förhands-
 * visningarna pekar hit och inte på sig själva.
 */
export const SITE_URL = "https://www.workeatout.se";

/** Sökvägen som absolut adress: "/recept" → "https://www.workeatout.se/recept". */
export function absoluteUrl(path: string, baseUrl: string): string {
  return new URL(path, baseUrl).toString();
}

/** 10 → "PT10M", 75 → "PT1H15M" (ISO 8601, som schema.org vill ha). */
export function isoDuration(minutes: number): string {
  if (!Number.isInteger(minutes) || minutes < 1) {
    throw new RangeError(`Ogiltig tid: ${minutes}`);
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `PT${hours > 0 ? `${hours}H` : ""}${rest > 0 ? `${rest}M` : ""}`;
}

/** En ingrediens som en rad text: "1,5 dl havregryn (efter smak)". */
export function ingredientText(row: IngredientLineInput): string {
  const line = formatIngredientLine(row);
  const text = [line.amount, line.name].filter(Boolean).join(" ");
  return line.detail ? `${text} (${line.detail})` : text;
}

export type RecipeForSeo = {
  title: string;
  meal: Meal;
  prepTimeMinutes: number;
  imageUrl: string | null;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  instructions: string;
  ingredients: IngredientLineInput[];
};

/** Kort beskrivning för sökresultatet. Näringsvärden alltid som "ca". */
export function recipeDescription(recipe: RecipeForSeo): string {
  const meal = MEAL_LABELS[recipe.meal].toLowerCase();
  const names = recipe.ingredients.slice(0, 5).map((row) => row.name);
  const base = `${recipe.title}: recept till ${meal}, ca ${recipe.kcal} kcal per portion.`;
  return names.length > 0 ? `${base} Med ${names.join(", ")}.` : base;
}

/**
 * Receptet som schema.org/Recipe (JSON-LD). Google kan då visa det med bild,
 * tid och kcal i sökresultatet. Värdena gäller en portion i standardstorlek.
 */
export function recipeJsonLd(recipe: RecipeForSeo, url: string) {
  const steps = recipe.instructions
    .split(/\n+/)
    .map((step) => step.trim())
    .filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    url,
    description: recipeDescription(recipe),
    inLanguage: "sv-SE",
    ...(recipe.imageUrl ? { image: [recipe.imageUrl] } : {}),
    recipeCategory: MEAL_LABELS[recipe.meal],
    totalTime: isoDuration(recipe.prepTimeMinutes),
    recipeYield: "1 portion",
    nutrition: {
      "@type": "NutritionInformation",
      servingSize: "1 portion",
      calories: `${recipe.kcal} kcal`,
      proteinContent: `${recipe.protein} g`,
      carbohydrateContent: `${recipe.carbs} g`,
      fatContent: `${recipe.fat} g`,
    },
    recipeIngredient: recipe.ingredients.map(ingredientText),
    recipeInstructions: steps.map((text) => ({ "@type": "HowToStep", text })),
  };
}

/**
 * JSON som går att lägga i en <script>-tagg: "<" skrivs som <, så att
 * text i ett recept ("</script>") aldrig kan avsluta taggen.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
