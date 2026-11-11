// Ingredienskatalogen för seed: varje ingrediens med fast enhet och kategori i
// inköpslistan. Från v1:s fritext (#20) och de recept som lagts till sedan.
//
// Seed skapar bara det som saknas. När datan väl är inne ändras recept och
// ingredienser i admin – en ändring här når aldrig en databas där raden redan finns.
//
// Namnen är redan normaliserade (gemener, ett mellanslag), så att de är samma
// som normalizeIngredientName ger. Recepten i recipes.ts pekar på namnen här,
// och TypeScript säger till om ett namn saknas eller är felstavat.
//
// Principer:
// - Vikt (g) för det mesta, som i v1. Frukt som köps styckvis (äpple, banan,
//   apelsin, kiwi) i st. Vätska i dl (ml → dl).
// - Färska örter, citron, lime, vitlök m.m. är _efter smak_ – de kommer med i
//   inköpslistan men utan mängd.
// - Basvaror (isStaple) kommer inte med i inköpslistan.
import type {
  IngredientCategory,
  Unit,
} from "../../src/generated/prisma/enums";

export type SeedIngredient = {
  unit: Unit;
  category: IngredientCategory;
  isStaple?: boolean;
};

export const SEED_INGREDIENTS = {
  // ─── Frukt & grönt ─────────────────────────────────────────────────────────
  äpple: { unit: "st", category: "frukt_gront" },
  banan: { unit: "st", category: "frukt_gront" },
  apelsin: { unit: "st", category: "frukt_gront" },
  kiwi: { unit: "st", category: "frukt_gront" },
  mango: { unit: "g", category: "frukt_gront" },
  ananas: { unit: "g", category: "frukt_gront" },
  jordgubbar: { unit: "g", category: "frukt_gront" },
  avokado: { unit: "g", category: "frukt_gront" },
  citron: { unit: "efter_smak", category: "frukt_gront" },
  lime: { unit: "efter_smak", category: "frukt_gront" },

  tomat: { unit: "g", category: "frukt_gront" },
  gurka: { unit: "g", category: "frukt_gront" },
  paprika: { unit: "g", category: "frukt_gront" },
  salladsblad: { unit: "g", category: "frukt_gront" },
  ruccola: { unit: "g", category: "frukt_gront" },
  spenat: { unit: "g", category: "frukt_gront" },
  rödkål: { unit: "g", category: "frukt_gront" },
  vitkål: { unit: "g", category: "frukt_gront" },
  broccoli: { unit: "g", category: "frukt_gront" },
  sparris: { unit: "g", category: "frukt_gront" },
  zucchini: { unit: "g", category: "frukt_gront" },
  champinjoner: { unit: "g", category: "frukt_gront" },
  morot: { unit: "g", category: "frukt_gront" },
  "gul lök": { unit: "g", category: "frukt_gront" },
  rödlök: { unit: "g", category: "frukt_gront" },
  potatis: { unit: "g", category: "frukt_gront" },
  sötpotatis: { unit: "g", category: "frukt_gront" },
  blomkål: { unit: "g", category: "frukt_gront" },
  körsbärstomater: { unit: "g", category: "frukt_gront" },

  vitlök: { unit: "efter_smak", category: "frukt_gront" },
  ingefära: { unit: "efter_smak", category: "frukt_gront" },
  chili: { unit: "efter_smak", category: "frukt_gront" },
  dill: { unit: "efter_smak", category: "frukt_gront" },
  basilika: { unit: "efter_smak", category: "frukt_gront" },
  koriander: { unit: "efter_smak", category: "frukt_gront" },
  gräslök: { unit: "efter_smak", category: "frukt_gront" },
  persilja: { unit: "efter_smak", category: "frukt_gront" },
  mynta: { unit: "efter_smak", category: "frukt_gront" },

  // ─── Bröd ──────────────────────────────────────────────────────────────────
  knäckebröd: { unit: "st", category: "brod" },
  riskakor: { unit: "st", category: "brod" },
  fullkornstortilla: { unit: "st", category: "brod" },

  // ─── Kött & fisk ───────────────────────────────────────────────────────────
  kycklingfilé: { unit: "g", category: "kott_fisk" },
  kalkonfilé: { unit: "g", category: "kott_fisk" },
  kalkonpålägg: { unit: "g", category: "kott_fisk" },
  "mager kalkonfärs": { unit: "g", category: "kott_fisk" },
  "nötfärs 5 %": { unit: "g", category: "kott_fisk" },
  lövbiff: { unit: "g", category: "kott_fisk" },
  viltskav: { unit: "g", category: "kott_fisk" },
  fläskfilé: { unit: "g", category: "kott_fisk" },
  lax: { unit: "g", category: "kott_fisk" },
  torsk: { unit: "g", category: "kott_fisk" },
  "skalade räkor": { unit: "g", category: "kott_fisk" },

  // ─── Mejeri & ägg ──────────────────────────────────────────────────────────
  ägg: { unit: "st", category: "mejeri_agg" },
  äggvita: { unit: "g", category: "mejeri_agg" },
  lättkvarg: { unit: "g", category: "mejeri_agg" },
  "grekisk yoghurt 0–2 %": { unit: "g", category: "mejeri_agg" },
  keso: { unit: "g", category: "mejeri_agg" },
  lättmjölk: { unit: "dl", category: "mejeri_agg" },
  parmesan: { unit: "g", category: "mejeri_agg" },
  "lätt matlagningsyoghurt": { unit: "msk", category: "mejeri_agg" },

  // ─── Frysvaror ─────────────────────────────────────────────────────────────
  blåbär: { unit: "g", category: "frys" },
  hallon: { unit: "g", category: "frys" },
  björnbär: { unit: "g", category: "frys" },
  "blandade bär": { unit: "g", category: "frys" },
  wokgrönsaker: { unit: "g", category: "frys" },
  "haricots verts": { unit: "g", category: "frys" },
  blomkålsris: { unit: "g", category: "frys" },
  lingon: { unit: "g", category: "frys" },

  // ─── Skafferi ──────────────────────────────────────────────────────────────
  havregryn: { unit: "g", category: "skafferi" },
  müsli: { unit: "g", category: "skafferi" },
  quinoa: { unit: "g", category: "skafferi" },
  råris: { unit: "g", category: "skafferi" },
  fullkornsris: { unit: "g", category: "skafferi" },
  "svart ris": { unit: "g", category: "skafferi" },
  ris: { unit: "g", category: "skafferi" },
  bönpasta: { unit: "g", category: "skafferi" },
  "tonfisk i vatten": { unit: "g", category: "skafferi" },
  "krossade tomater": { unit: "g", category: "skafferi" },
  chiafrön: { unit: "g", category: "skafferi" },
  sesamfrön: { unit: "tsk", category: "skafferi" },
  valnötter: { unit: "g", category: "skafferi" },
  cashewnötter: { unit: "g", category: "skafferi" },
  pekannötter: { unit: "g", category: "skafferi" },
  gojibär: { unit: "g", category: "skafferi" },
  "osötad sylt": { unit: "tsk", category: "skafferi" },
  kakao: { unit: "tsk", category: "skafferi" },
  bakpulver: { unit: "tsk", category: "skafferi" },
  sötströ: { unit: "efter_smak", category: "skafferi" },
  soja: { unit: "msk", category: "skafferi" },
  ostronsås: { unit: "tsk", category: "skafferi" },
  pesto: { unit: "g", category: "skafferi" },
  dijonsenap: { unit: "efter_smak", category: "skafferi" },
  "svarta bönor": { unit: "g", category: "skafferi" },
  "lätt kokosmjölk": { unit: "dl", category: "skafferi" },
  mandel: { unit: "g", category: "skafferi" },
  jordnötssmör: { unit: "g", category: "skafferi" },
  "mörk choklad": { unit: "g", category: "skafferi" },
  oliver: { unit: "g", category: "skafferi" },
  kapris: { unit: "tsk", category: "skafferi" },
  olivolja: { unit: "tsk", category: "skafferi" },
  sesamolja: { unit: "g", category: "skafferi" },
  gochujang: { unit: "tsk", category: "skafferi" },
  salsa: { unit: "efter_smak", category: "skafferi" },

  // ─── Kryddor & smaksättning ────────────────────────────────────────────────
  kanel: { unit: "efter_smak", category: "kryddor" },
  vaniljpulver: { unit: "efter_smak", category: "kryddor" },
  paprikapulver: { unit: "efter_smak", category: "kryddor" },
  örtkryddor: { unit: "efter_smak", category: "kryddor" },
  oregano: { unit: "efter_smak", category: "kryddor" },
  timjan: { unit: "efter_smak", category: "kryddor" },
  tacokrydda: { unit: "efter_smak", category: "kryddor" },
  örtsalt: { unit: "efter_smak", category: "kryddor" },
  kardemumma: { unit: "efter_smak", category: "kryddor" },
  curry: { unit: "efter_smak", category: "kryddor" },
  gurkmeja: { unit: "efter_smak", category: "kryddor" },
  dragon: { unit: "efter_smak", category: "kryddor" },
  // Basvaror: finns hemma, kommer inte med i inköpslistan.
  salt: { unit: "efter_smak", category: "kryddor", isStaple: true },
  svartpeppar: { unit: "efter_smak", category: "kryddor", isStaple: true },

  // ─── Proteinpulver ─────────────────────────────────────────────────────────
  proteinpulver: { unit: "g", category: "proteinpulver" },
  kasein: { unit: "g", category: "proteinpulver" },

  // ─── Övrigt ────────────────────────────────────────────────────────────────
  vatten: { unit: "dl", category: "ovrigt", isStaple: true },
} as const satisfies Record<string, SeedIngredient>;

export type SeedIngredientName = keyof typeof SEED_INGREDIENTS;
