// Appens adresser som används på fler än ett ställe (sidor, proxy, formulär).
// Ingen server-only – klientkomponenter behöver dem också.

import type { Meal } from "@/lib/schemas/recipe";
import type { TrainingForm } from "@/lib/schemas/training";

export const ROUTES = {
  home: "/",
  signIn: "/logga-in",
  signUp: "/registrera",
  /** Efter registreringen: "Kolla din e-post", med "Skicka igen". */
  checkEmail: "/kolla-din-e-post",
  /** Dit länken i bekräftelsemejlet leder (better-auths callbackURL). */
  verifyEmail: "/bekrafta-e-post",
  /** Be om en länk för att välja nytt lösenord. */
  forgotPassword: "/glomt-losenord",
  /** Dit länken i återställningsmejlet leder (better-auths redirectTo), med ?token=. */
  resetPassword: "/aterstall-losenord",
  /** Dit man kommer efter inloggningen. */
  week: "/vecka",
  /** Mitt konto: namn, lösenord, logga ut överallt, radera kontot. */
  account: "/konto",
  shoppingList: "/inkopslista",
  recipes: "/recept",
  /** Admin: översikten och dess undersidor (#23–#27). */
  admin: "/admin",
  adminRecipes: "/admin/recept",
  adminNewRecipe: "/admin/recept/nytt",
  adminIngredients: "/admin/ingredienser",
  adminMembers: "/admin/medlemmar",
  /** Avsnitt på startsidan (#18). */
  meals: "/#maltider",
  trainingPrograms: "/#traningsprogram",
  /** Träningssidorna (#34). */
  training: "/traning",
  terms: "/villkor",
  privacy: "/integritet",
} as const;

/** Recepten för en måltid, t.ex. "/recept?maltid=frukost" (receptsidan, #22). */
export function recipesForMeal(meal: Meal): string {
  return `${ROUTES.recipes}?maltid=${meal}`;
}

/** Ett recept, t.ex. "/recept/kanelgrot-med-kvarg-och-bar" – går att dela. */
export function recipePath(slug: string): string {
  return `${ROUTES.recipes}/${slug}`;
}

/** Ändra ett recept i admin, t.ex. "/admin/recept/<id>". */
export function adminRecipePath(id: string): string {
  return `${ROUTES.adminRecipes}/${encodeURIComponent(id)}`;
}

/**
 * Medlemslistan med sökning och sida, t.ex. "/admin/medlemmar?sok=anna&sida=2".
 * Sida 1 och en tom sökning syns inte i adressen.
 */
export function adminMembersPath({
  search,
  page = 1,
}: {
  search?: string;
  page?: number;
}): string {
  const params = new URLSearchParams();
  if (search) {
    params.set("sok", search);
  }
  if (page > 1) {
    params.set("sida", String(page));
  }
  const query = params.toString();
  return query ? `${ROUTES.adminMembers}?${query}` : ROUTES.adminMembers;
}

/** Ett träningsupplägg, t.ex. "/traning?form=styrka-puls" (#34). */
export function trainingForForm(form: TrainingForm): string {
  return `${ROUTES.training}?form=${form}`;
}
