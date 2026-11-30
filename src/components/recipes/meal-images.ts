import type { Meal } from "@/lib/schemas/recipe";

/**
 * En bild per måltid, kopior av receptbilder från appen. Används på startsidan
 * och som reservbild för recept som saknar egen bild.
 */
export const MEAL_IMAGES: Record<Meal, { src: string; alt: string }> = {
  frukost: {
    src: "/maltider/frukost-havreplattar.webp",
    alt: "Havreplättar med blåbär på en ljus tallrik",
  },
  mellanmal: {
    src: "/maltider/mellanmal-hallon-cheesecake.webp",
    alt: "Hallon-cheesecake i glas toppad med hallon och havre",
  },
  lunch_middag: {
    src: "/maltider/lunch-middag-citronkyckling.webp",
    alt: "Citronkyckling med quinoa och sallad med tomat och gurka",
  },
  kvallsmat: {
    src: "/maltider/kvallsmat-omelett.webp",
    alt: "Omelett med svamp och spenat",
  },
  // Ingen egen bild än – såserna äts till lunch och middag. Admin kan ladda
  // upp en bild per sås.
  kall_sas: {
    src: "/maltider/lunch-middag-citronkyckling.webp",
    alt: "Citronkyckling med quinoa och sallad med tomat och gurka",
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
