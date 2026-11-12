// Appens adresser som används på fler än ett ställe (sidor, proxy, formulär).
// Ingen server-only – klientkomponenter behöver dem också.

import type { WeekTarget } from "@/lib/schemas/meal-plan";
import type { Meal } from "@/lib/schemas/recipe";
import type { TrainingDaysPerWeek, TrainingForm } from "@/lib/schemas/training";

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
  /** Mitt konto (namnet i navbaren): logga ut, namn, lösenord, radera kontot. */
  account: "/konto",
  /** "Ladda ner mina uppgifter" (#43): JSON-filen från en route handler. */
  accountExport: "/konto/mina-uppgifter",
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
  articles: "/#artiklar",
  /** Träningssidorna (#34). */
  training: "/traning",
  terms: "/villkor",
  privacy: "/integritet",
  /** Artiklarna. Sammanfattningarna ligger på startsidan. */
  kcalArticle: "/artiklar/vad-ar-en-kcal",
  trainingArticle: "/artiklar/vad-hander-nar-vi-tranar",
} as const;

/** Platsen i veckan som `?dag=2&plats=frukost`, eller ingenting. */
function weekTargetQuery(target: WeekTarget | undefined): string {
  return target ? `dag=${target.day}&plats=${target.slot}` : "";
}

/**
 * Recepten för en måltid, t.ex. "/recept?maltid=frukost" (receptsidan, #22).
 * Med `target` (Lägg till/Byt i veckan) följer platsen med:
 * "/recept?maltid=frukost&dag=2&plats=frukost" – se weekTargetSchema.
 */
export function recipesForMeal(meal: Meal, target?: WeekTarget): string {
  const query = weekTargetQuery(target);
  return `${ROUTES.recipes}?maltid=${meal}${query && `&${query}`}`;
}

/**
 * Ett recept, t.ex. "/recept/kanelgrot-med-kvarg-och-bar" – går att dela.
 * Med `target` är dag och måltid redan valda i Lägg i veckan.
 */
export function recipePath(slug: string, target?: WeekTarget): string {
  const query = weekTargetQuery(target);
  return `${ROUTES.recipes}/${slug}${query && `?${query}`}`;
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

/**
 * Ett träningsupplägg, t.ex. "/traning?form=styrka-puls" (#34) – med antal
 * dagar "/traning?form=styrka-puls&dagar=4". Utan dagar visar sidan 3 dagar.
 */
export function trainingForForm(
  form: TrainingForm,
  daysPerWeek?: TrainingDaysPerWeek,
): string {
  const days = daysPerWeek ? `&dagar=${daysPerWeek}` : "";
  return `${ROUTES.training}?form=${form}${days}`;
}
