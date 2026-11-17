import "server-only";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import {
  openFoodFactsUrl,
  openFoodFactsUserAgent,
  parseOpenFoodFactsProduct,
  type OpenFoodFactsProduct,
} from "@/lib/rules/open-food-facts";

// Varor med streckkod (#60). Slås upp i Open Food Facts från servern och sparas
// i FoodProduct (gemensamt innehåll), så att samma kod inte slås upp igen.
//
// GDPR: till Open Food Facts skickas bara streckkoden och appens User-Agent –
// aldrig användar-id, e-post, IP eller något annat som pekar ut användaren.
// Vem som skannade vad sparas inte här (bara i användarens egen logg).

export type FoodProduct = OpenFoodFactsProduct & { barcode: string };

/** En sparad vara hämtas igen efter så här lång tid – Open Food Facts rättas. */
const REFRESH_AFTER_MS = 30 * 24 * 60 * 60 * 1000;
/** Svarar inte Open Food Facts på så här lång tid ger vi upp. */
const TIMEOUT_MS = 5000;

export type LookupResult =
  | { status: "found"; product: FoodProduct }
  | { status: "notFound" }
  | { status: "unavailable" };

/**
 * Varan med streckkoden (redan kontrollerad med barcodeSchema). Från vår
 * tabell om den finns och är färsk, annars från Open Food Facts. Går Open
 * Food Facts inte att nå används en gammal kopia om vi har en.
 */
export async function lookupProduct(barcode: string): Promise<LookupResult> {
  const saved = await prisma.foodProduct.findUnique({
    where: { barcode },
    select: {
      barcode: true,
      name: true,
      brand: true,
      kcal: true,
      protein: true,
      carbs: true,
      fat: true,
      fetchedAt: true,
    },
  });
  if (saved && Date.now() - saved.fetchedAt.getTime() < REFRESH_AFTER_MS) {
    return { status: "found", product: withoutFetchedAt(saved) };
  }

  let product: OpenFoodFactsProduct | null;
  try {
    product = await fetchFromOpenFoodFacts(barcode);
  } catch {
    // Ingen streckkod i loggen – den kan säga vad någon äter.
    console.error("Open Food Facts gick inte att nå");
    return saved
      ? { status: "found", product: withoutFetchedAt(saved) }
      : { status: "unavailable" };
  }
  if (!product) {
    return { status: "notFound" };
  }

  const data = { ...product, fetchedAt: new Date() };
  await prisma.foodProduct.upsert({
    where: { barcode },
    create: { barcode, ...data },
    update: data,
  });
  return { status: "found", product: { barcode, ...product } };
}

/** Det klienten får – inte när varan hämtades. */
function withoutFetchedAt(
  saved: FoodProduct & { fetchedAt: Date },
): FoodProduct {
  return {
    barcode: saved.barcode,
    name: saved.name,
    brand: saved.brand,
    kcal: saved.kcal,
    protein: saved.protein,
    carbs: saved.carbs,
    fat: saved.fat,
  };
}

/** Null om varan inte finns hos Open Food Facts. Kastar om de inte svarar. */
async function fetchFromOpenFoodFacts(
  barcode: string,
): Promise<OpenFoodFactsProduct | null> {
  const response = await fetch(openFoodFactsUrl(barcode), {
    headers: {
      accept: "application/json",
      "user-agent": openFoodFactsUserAgent(env.BETTER_AUTH_URL),
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return parseOpenFoodFactsProduct(await response.json());
}
