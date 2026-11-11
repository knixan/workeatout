// Kalla såser (måltiden "Kalla såser"): tillbehör som väljs till lunch eller
// middag i menyn. Samma regler för ingrediensrader som i recipes.ts.
//
// Näringsvärdena gäller hela satsen (räcker till 1–2 portioner), som i
// originalet. Bara kcal finns där – protein, kolhydrater och fett är
// uppskattade från ingredienserna (grekisk yoghurt 0–2 % ca 9/4/2 g per 100 g).
// Ett kcal-intervall blir mittvärdet, som för recepten.
import { nutritionMidpoint as mid } from "../../src/lib/rules/nutrition";
import type { SeedRecipe } from "./recipes";

const PORTIONS_NOTE =
  "Räcker till 1–2 portioner. Näringsvärdet gäller hela satsen.";

export const COLD_SAUCES: readonly SeedRecipe[] = [
  {
    slug: "citron-och-dillsas",
    title: "Citron- och dillsås",
    meal: "kall_sas",
    prepTimeMinutes: 5,
    ingredients: [
      ["grekisk yoghurt 0–2 %", 100],
      ["citron", null],
      ["dill", null],
      ["svartpeppar", null],
      ["salt", null],
    ],
    instructions: `Rör ihop och låt stå kallt 10 minuter.\n\n${PORTIONS_NOTE}`,
    kcal: 65,
    protein: 9,
    carbs: 4,
    fat: 2,
  },
  {
    slug: "avokado-och-korianderyoghurt",
    title: "Avokado- och korianderyoghurt",
    meal: "kall_sas",
    prepTimeMinutes: 5,
    ingredients: [
      ["grekisk yoghurt 0–2 %", 50],
      ["avokado", 25],
      ["lime", null],
      ["koriander", null],
      ["chili", null],
      ["salt", null],
    ],
    instructions: `Mosa avokado och rör med yoghurt och kryddor. Späd med limejuice.\n\n${PORTIONS_NOTE}`,
    kcal: 75,
    protein: 5,
    carbs: 3,
    fat: 5,
  },
  {
    slug: "tzatziki",
    title: "Tzatziki",
    meal: "kall_sas",
    prepTimeMinutes: 10,
    ingredients: [
      ["grekisk yoghurt 0–2 %", 100],
      ["gurka", 50],
      ["vitlök", null],
      ["citron", null],
      ["dill", null, "eller mynta"],
    ],
    instructions: `Riv gurkan, krama ur vätskan och blanda med yoghurt och kryddor.\n\n${PORTIONS_NOTE}`,
    kcal: 75,
    protein: 9,
    carbs: 5,
    fat: 2,
  },
  {
    slug: "curry-och-mangosas",
    title: "Curry- och mangosås",
    meal: "kall_sas",
    prepTimeMinutes: 5,
    ingredients: [
      ["grekisk yoghurt 0–2 %", 80],
      ["mango", 30],
      ["curry", null],
      ["lime", null],
      ["sötströ", null, "efter smak"],
    ],
    instructions: `Mixa eller mosa mangon och blanda med yoghurt, curry och lime.\n\n${PORTIONS_NOTE}`,
    kcal: 75,
    protein: 7,
    carbs: 8,
    fat: 2,
  },
  {
    slug: "asiatisk-lime-och-sojadressing",
    title: "Asiatisk lime- och sojadressing",
    meal: "kall_sas",
    prepTimeMinutes: 5,
    ingredients: [
      ["soja", 0.33, "1 tsk"],
      ["ostronsås", 1],
      ["lime", null],
      ["ingefära", null],
      ["vitlök", null],
      ["vatten", 0.2, "1–2 msk"],
      ["sötströ", null],
    ],
    instructions: `Rör ihop och häll över maten. Använd som dressing eller låt grönsakerna snabbt wokas i den.\n\n${PORTIONS_NOTE}`,
    kcal: mid(20, 30),
    protein: 1,
    carbs: 4,
    fat: 0,
  },
  {
    // Från "Fler snabba såser" – de andra såserna där finns redan ovan.
    slug: "vitloks-och-ortsas",
    title: "Vitlöks- och örtsås",
    meal: "kall_sas",
    prepTimeMinutes: 5,
    ingredients: [
      ["grekisk yoghurt 0–2 %", 60],
      ["vitlök", null, "pressad"],
      ["persilja", null],
      ["oregano", null],
      ["citron", null],
    ],
    instructions: `Rör ihop yoghurt, pressad vitlök, persilja, oregano och citron. Låt stå kallt en stund.\n\n${PORTIONS_NOTE}`,
    kcal: mid(35, 45),
    protein: 5,
    carbs: 3,
    fat: 1,
  },
];
