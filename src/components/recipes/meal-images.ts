import type { Meal } from "@/lib/schemas/recipe";

/**
 * En bild per måltid (från v1). Används på startsidan och som reservbild för
 * recept som saknar egen bild.
 */
export const MEAL_IMAGES: Record<Meal, { src: string; alt: string }> = {
  frukost: {
    src: "/maltider/frukost.webp",
    alt: "Smoothiebowl med kiwi, jordgubbar, banan och pumpafrön",
  },
  mellanmal: {
    src: "/maltider/mellanmal.webp",
    alt: "Overnight oats i glasburk toppad med hallon",
  },
  lunch_middag: {
    src: "/maltider/lunch-middag.webp",
    alt: "Skål med grillad kyckling, quinoa, avokado och gurka",
  },
  kvallsmat: {
    src: "/maltider/kvallsmat.webp",
    alt: "Omelettrullar med kalkon och spenat",
  },
  // Ingen egen bild än – såserna äts till lunch och middag. Admin kan ladda
  // upp en bild per sås.
  kall_sas: {
    src: "/maltider/lunch-middag.webp",
    alt: "Skål med grillad kyckling, quinoa, avokado och gurka",
  },
};

/**
 * Receptets egen bild (uppladdad av admin till UploadThing), annars måltidens.
 */
export function recipeImageSrc(recipe: {
  imageUrl: string | null;
  meal: Meal;
}): string {
  return recipe.imageUrl ?? MEAL_IMAGES[recipe.meal].src;
}
