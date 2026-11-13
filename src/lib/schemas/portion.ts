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

/** Ungefärligt snitt i kcal per dag för en hel dag med recepten på nivån. */
export function portionLevelDayKcal(level: PortionLevel): number {
  return STANDARD_DAY_KCAL + PORTION_LEVEL_EXTRA_KCAL[level];
}

/** Snittet som text i väljaren, t.ex. "ca 1 650 kcal/dag" (alltid ungefärligt). */
export function formatPortionLevelDayKcal(level: PortionLevel): string {
  return `ca ${portionLevelDayKcal(level).toLocaleString("sv-SE")} kcal/dag`;
}

export const PORTION_LEVEL_LABELS: Record<PortionLevel, string> = {
  standard: "Smal",
  storre: "Medium",
  annu_storre: "Large",
  storst: "XL",
};

/**
 * Exempel i väljaren: vem nivån brukar passa, efter riktvärdena i
 * ENERGY_NEEDS_GUIDE. En rad per exempel.
 */
export const PORTION_LEVEL_EXAMPLES: Record<PortionLevel, readonly string[]> = {
  standard: ["Kvinna som vill gå ner i vikt"],
  storre: ["Kvinna som vill behålla vikten", "Man som vill gå ner i vikt"],
  annu_storre: ["Kvinna som vill gå upp i vikt", "Man som vill behålla vikten"],
  storst: ["Man som vill gå upp i vikt"],
};

export const setPortionLevelSchema = z.object({
  portionLevel: z.enum(PortionLevel, "Välj en portionsstorlek"),
});

export type SetPortionLevelInput = z.infer<typeof setPortionLevelSchema>;
