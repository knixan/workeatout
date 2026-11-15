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
// - portionRole: det som skalas när en medlem väljer större portioner –
//   kolhydrat (ris, pasta, potatis, havregryn, bröd) och protein (kött, fisk,
//   ägg, kvarg, keso, proteinpulver). Utan = fast. Rollerna för de
//   ingredienser som fanns då satte migreringen 20261112120000_portioner.
//   Senare ingredienser får sin roll när seed skapar dem.
import type {
  IngredientCategory,
  PortionRole,
  Unit,
} from "../../src/generated/prisma/enums";

export type SeedIngredient = {
  unit: Unit;
  category: IngredientCategory;
  isStaple?: boolean;
  portionRole?: PortionRole;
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
  potatis: { unit: "g", category: "frukt_gront", portionRole: "kolhydrat" },
  sötpotatis: { unit: "g", category: "frukt_gront", portionRole: "kolhydrat" },
  blomkål: { unit: "g", category: "frukt_gront" },
  körsbärstomater: { unit: "g", category: "frukt_gront" },
  päron: { unit: "st", category: "frukt_gront" },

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
  knäckebröd: { unit: "st", category: "brod", portionRole: "kolhydrat" },
  riskakor: { unit: "st", category: "brod", portionRole: "kolhydrat" },
  fullkornstortilla: { unit: "st", category: "brod", portionRole: "kolhydrat" },
  surdegsbröd: { unit: "g", category: "brod", portionRole: "kolhydrat" },

  // ─── Kött & fisk ───────────────────────────────────────────────────────────
  kycklingfilé: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  kalkonfilé: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  kalkonpålägg: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  "mager kalkonfärs": {
    unit: "g",
    category: "kott_fisk",
    portionRole: "protein",
  },
  "nötfärs 5 %": { unit: "g", category: "kott_fisk", portionRole: "protein" },
  lövbiff: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  ryggbiff: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  viltskav: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  fläskfilé: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  lax: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  torsk: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  "skalade räkor": { unit: "g", category: "kott_fisk", portionRole: "protein" },
  fläskytterfilé: { unit: "g", category: "kott_fisk", portionRole: "protein" },
  kassler: { unit: "g", category: "kott_fisk", portionRole: "protein" },

  // ─── Mejeri & ägg ──────────────────────────────────────────────────────────
  ägg: { unit: "st", category: "mejeri_agg", portionRole: "protein" },
  äggvita: { unit: "g", category: "mejeri_agg", portionRole: "protein" },
  lättkvarg: { unit: "g", category: "mejeri_agg", portionRole: "protein" },
  "grekisk yoghurt 0–2 %": {
    unit: "g",
    category: "mejeri_agg",
    portionRole: "protein",
  },
  keso: { unit: "g", category: "mejeri_agg", portionRole: "protein" },
  lättmjölk: { unit: "dl", category: "mejeri_agg" },
  parmesan: { unit: "g", category: "mejeri_agg" },
  "lätt matlagningsyoghurt": { unit: "msk", category: "mejeri_agg" },
  fetaost: { unit: "g", category: "mejeri_agg" },
  smör: { unit: "g", category: "mejeri_agg" },

  // ─── Frysvaror ─────────────────────────────────────────────────────────────
  blåbär: { unit: "g", category: "frys" },
  hallon: { unit: "g", category: "frys" },
  björnbär: { unit: "g", category: "frys" },
  "blandade bär": { unit: "g", category: "frys" },
  wokgrönsaker: { unit: "g", category: "frys" },
  "haricots verts": { unit: "g", category: "frys" },
  blomkålsris: { unit: "g", category: "frys" },
  lingon: { unit: "g", category: "frys" },
  körsbär: { unit: "g", category: "frys" },

  // ─── Skafferi ──────────────────────────────────────────────────────────────
  havregryn: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  müsli: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  quinoa: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  råris: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  fullkornsris: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  "svart ris": { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  ris: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  bönpasta: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  fullkornspasta: {
    unit: "g",
    category: "skafferi",
    portionRole: "kolhydrat",
  },
  bulgur: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  couscous: { unit: "g", category: "skafferi", portionRole: "kolhydrat" },
  "tonfisk i vatten": {
    unit: "g",
    category: "skafferi",
    portionRole: "protein",
  },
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
  honung: { unit: "tsk", category: "skafferi" },
  pumpakärnor: { unit: "g", category: "skafferi" },
  kokosolja: { unit: "tsk", category: "skafferi" },
  saltgurka: { unit: "g", category: "skafferi" },
  bostongurka: { unit: "g", category: "skafferi" },
  lättmajonnäs: { unit: "tsk", category: "skafferi" },
  balsamvinäger: { unit: "tsk", category: "skafferi" },
  vitvinsvinäger: { unit: "efter_smak", category: "skafferi" },
  oxfond: { unit: "efter_smak", category: "skafferi" },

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
  lakritspulver: { unit: "efter_smak", category: "kryddor" },
  muskot: { unit: "efter_smak", category: "kryddor" },
  vitpeppar: { unit: "efter_smak", category: "kryddor" },
  rosépeppar: { unit: "efter_smak", category: "kryddor" },
  cayennepeppar: { unit: "efter_smak", category: "kryddor" },
  vitlökspulver: { unit: "efter_smak", category: "kryddor" },
  // Basvaror: finns hemma, kommer inte med i inköpslistan.
  salt: { unit: "efter_smak", category: "kryddor", isStaple: true },
  svartpeppar: { unit: "efter_smak", category: "kryddor", isStaple: true },

  // ─── Proteinpulver ─────────────────────────────────────────────────────────
  proteinpulver: {
    unit: "g",
    category: "proteinpulver",
    portionRole: "protein",
  },
  kasein: { unit: "g", category: "proteinpulver", portionRole: "protein" },

  // ─── Övrigt ────────────────────────────────────────────────────────────────
  vatten: { unit: "dl", category: "ovrigt", isStaple: true },
} as const satisfies Record<string, SeedIngredient>;

export type SeedIngredientName = keyof typeof SEED_INGREDIENTS;
