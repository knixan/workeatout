// Portionsnivå (#69): medlemmen väljer hur stora portioner hen vill ha, och
// recepten räknas om (src/lib/rules/portion.ts). Recepten i admin är
// standardnivån. Vi sparar bara nivån – inte kön, vikt eller mål. Tabellen med
// riktvärden (ENERGY_NEEDS_GUIDE) är bara en hjälp att välja.
import { z } from "zod";

import { PortionLevel } from "@/generated/prisma/enums";

export { PortionLevel };

/** Nivåerna i den ordning de visas, minst först. */
export const PORTION_LEVELS = Object.values(PortionLevel);

/**
 * En hel dag med standardrecepten ger ca 1 650 kcal (snittet i guiden "Så
 * använder du recepten"). Påslaget fördelas på recepten efter hur stor del av
 * en sådan dag de är: ett recept på 330 kcal (1/5 av dagen) får 1/5 av påslaget.
 */
export const STANDARD_DAY_KCAL = 1650;

/**
 * Ungefärligt påslag i kcal per dag jämfört med standard. Från riktvärdena i
 * ENERGY_NEEDS_GUIDE (NNR 2023): mitten av varje spann minus ca 1 650.
 */
export const PORTION_LEVEL_EXTRA_KCAL: Record<PortionLevel, number> = {
  standard: 0,
  storre: 500,
  annu_storre: 900,
  storst: 1300,
};

export const PORTION_LEVEL_LABELS: Record<PortionLevel, string> = {
  standard: "Standard",
  storre: "Större",
  annu_storre: "Ännu större",
  storst: "Störst",
};

/** Hjälpen i väljaren: ungefär hur mycket en dag blir och vem det brukar passa. */
export const PORTION_LEVEL_GUIDE: Record<
  PortionLevel,
  { dayKcal: string; fits: string }
> = {
  standard: {
    dayKcal: "ca 1 600–1 900 kcal per dag",
    fits: "Kvinna som vill gå ner i vikt",
  },
  storre: {
    dayKcal: "ca 2 000–2 400 kcal per dag",
    fits: "Kvinna som vill behålla vikten, man som vill gå ner i vikt",
  },
  annu_storre: {
    dayKcal: "ca 2 300–2 800 kcal per dag",
    fits: "Kvinna som vill gå upp lite, man som vill behålla vikten",
  },
  storst: {
    dayKcal: "ca 2 700–3 200 kcal per dag",
    fits: "Man som vill gå upp lite",
  },
};

export const setPortionLevelSchema = z.object({
  portionLevel: z.enum(PortionLevel, "Välj en portionsstorlek"),
});

export type SetPortionLevelInput = z.infer<typeof setPortionLevelSchema>;
