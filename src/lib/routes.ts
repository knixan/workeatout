// Appens adresser som används på fler än ett ställe (sidor, proxy, formulär).
// Ingen server-only – klientkomponenter behöver dem också.

import type { DiaryMeal } from "@/lib/schemas/food-log";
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
  /** Matdagboken (#38): dagens loggade måltider. */
  diary: "/dagbok",
  /** Logga något i matdagboken: sök livsmedel, skanna eller skriv in själv. */
  diaryAdd: "/dagbok/lagg-till",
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
  /** Ladda ner appen (#87): Android-appen och instruktionen för iPhone. */
  app: "/appen",
  /** Android-appen från PWABuilder (public/app/). Ny version: byt filen. */
  androidApk: "/app/workeatout.apk",
  /** Visas av service workern när en sida inte går att hämta utan nät (#35). */
  offline: "/offline",
  privacy: "/integritet",
  /** Artiklarna. Sammanfattningarna ligger på startsidan. */
  kcalArticle: "/artiklar/vad-ar-en-kcal",
  trainingArticle: "/artiklar/vad-hander-nar-vi-tranar",
  loseWeightArticle: "/artiklar/ga-ner-i-vikt",
  gainWeightArticle: "/artiklar/ga-upp-i-vikt",
  maintainWeightArticle: "/artiklar/behalla-vikten",
  weightHealthArticle: "/artiklar/vikt-och-halsa",
} as const;

/** Flikarna på Min vecka, i adressen som `?flik=`. Kost är förvald. */
export const WEEK_TABS = ["kost", "traning"] as const;
export type WeekTab = (typeof WEEK_TABS)[number];

/** Fliken från adressen. Okänd, saknad eller upprepad → kost. */
export function parseWeekTab(value: string | string[] | undefined): WeekTab {
  return value === "traning" ? "traning" : "kost";
}

/** Min vecka med en flik: "/vecka" (kost) eller "/vecka?flik=traning". */
export function weekPath(tab: WeekTab = "kost"): string {
  return tab === "kost" ? ROUTES.week : `${ROUTES.week}?flik=${tab}`;
}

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

/**
 * Matdagboken för en dag, t.ex. "/dagbok?datum=2026-11-16". Utan datum (eller
 * med dagens) bara "/dagbok" – sidan visar idag.
 */
export function diaryPath(date?: string, today?: string): string {
  return date && date !== today
    ? `${ROUTES.diary}?datum=${date}`
    : ROUTES.diary;
}

/** Sätten att logga på sidan Lägg till, i adressen som `?satt=`. */
export const DIARY_ADD_METHODS = ["sok", "streckkod", "foto", "egen"] as const;
export type DiaryAddMethod = (typeof DIARY_ADD_METHODS)[number];

/**
 * Lägg till i matdagboken, t.ex.
 * "/dagbok/lagg-till?datum=2026-11-16&maltid=lunch&satt=streckkod&sok=mjölk".
 */
export function diaryAddPath({
  date,
  meal,
  method,
  search,
}: {
  date: string;
  meal: DiaryMeal;
  method?: DiaryAddMethod;
  search?: string;
}): string {
  const params = new URLSearchParams({ datum: date, maltid: meal });
  if (method && method !== "sok") {
    params.set("satt", method);
  }
  if (search) {
    params.set("sok", search);
  }
  return `${ROUTES.diaryAdd}?${params.toString()}`;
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
