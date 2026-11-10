// Receptguiderna från v1 (src/data/recipes.ts), ordagrant. Statiskt innehåll
// för receptsidan (#22) – inte i databasen, eftersom bara utvecklare ändrar det.

export type RecipeGuide = {
  title: string;
  paragraphs: readonly string[];
};

export const RECIPE_USAGE_GUIDE: RecipeGuide = {
  title: "Så använder du recepten",
  paragraphs: [
    "Välj en måltid i samma kategori som i ditt grundschema. Recepten är gjorda för ungefär liknande portionsstorlekar och måltidsnivåer, men exakta kcal beror på märke, fetthalt och tillagning. Väg pasta, ris och quinoa torrt; kött och fisk anges i rå vikt om inget annat står.",
    "Potatis anges i rå vikt och grönsaker som ungefärlig vikt.",
    "Tillaga utan extra olja, eller använd en liten mängd och räkna då med att fett och kalorier ökar. Välj osötad sylt och naturell lättkvarg omkring 0,1–0,3 % fett.",
    "Recepten är tänkta som variationer inom din angivna måltidsstruktur – inte som en ny individuell kostordination. Om du har exakta makromål från din rådgivare bör de styra framför uppskattningarna här.",
  ],
};

export const RECIPE_GUIDES: readonly RecipeGuide[] = [
  {
    title: "Smak utan att dra iväg i kcal",
    paragraphs: [
      "Grekisk yoghurt fungerar fint som kall sås. Välj gärna naturell 0–2 % fett och smaksätt med citron, vitlök, dill, persilja, curry, paprikapulver, chili eller örter.",
      "Avokado ger krämighet. Mixa 25–30 g avokado med 50 g grekisk yoghurt, lime, koriander eller vitlök och lite vatten. Det blir en smakrik sås på ungefär 65–80 kcal beroende på yoghurt.",
      "Asiatisk smak: soja (cirka 1 msk) ger vanligtvis få kcal. En liten mängd ostronsås, cirka 1 tsk–2 tsk, ger också relativt lite energi. Kontrollera etiketten eftersom märken skiljer sig åt; tänk även på salthalten.",
      "Räkna med extra energi från olja, pesto, nötter, ost och större mängder avokado. Använd gärna non-stick-panna, vatten eller buljong när du vill hålla måltiden nära uppskattningen.",
    ],
  },
  {
    title: "Fler snabba såser och smaksättningar",
    paragraphs: [
      "Dill- och citronsås: 60 g grekisk yoghurt 0–2 %, dill, citron, svartpeppar och lite salt. Ca 35–45 kcal.",
      "Vitlöks- och örtsås: 60 g grekisk yoghurt 0–2 %, pressad vitlök, persilja, oregano och citron. Ca 35–45 kcal.",
      "Avokado- och limesås: 25 g avokado, 50 g grekisk yoghurt 0–2 %, lime, koriander och vatten. Ca 65–80 kcal.",
      "Curry- och mangosås: 60 g grekisk yoghurt 0–2 %, curry och 20 g finhackad mango. Ca 45–55 kcal.",
      "Asiatisk woksås: 1 msk soja, 2 tsk ostronsås, vitlök, ingefära, chili och 1–2 msk vatten. Ca 15–25 kcal.",
    ],
  },
  {
    title: "Om kcal och portionsstorlek",
    paragraphs: [
      "Kcal och makron är ungefärliga uppskattningar per portion, avrundade för att vara praktiska. Olika märken av bönpasta, grekisk yoghurt, proteinpulver, keso, såser och köttfärs kan skilja sig tydligt i energi och protein. Kontrollera därför förpackningen om du behöver följa en bestämd energinivå mycket noggrant.",
      "Vill du hålla måltiden nära grundschemat: använd angivna mängder, välj magra mejeri- och köttalternativ och mät upp olja, pesto, nötter och avokado. Soja och ostronsås går bra i små mängder för smak, men de kan bidra med mycket salt.",
    ],
  },
];
