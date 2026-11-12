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

/**
 * Riktvärden för energi per dag, efter "Så använder du recepten".
 * "Behålla vikten" bygger på NNR 2023 (referensvärden för energi, PAL 1,6,
 * vuxna 18–70 år): kvinnor ca 1 960–2 250 kcal, män ca 2 410–2 820 kcal.
 * "Gå ner" är ca 300–500 kcal under, "gå upp" ca 250–500 kcal över.
 * Ändras referensvärdena, räkna om tabellen.
 */
export const ENERGY_NEEDS_GUIDE = {
  title: "Hur mycket energi behöver du?",
  intro: [
    "Hur mycket energi du behöver beror på vikt, längd, ålder och hur mycket du rör dig, så det kan skilja flera hundra kcal mellan två personer. Värdena nedan är grova riktvärden för vuxna med måttlig aktivitet, alltså vardagsrörelse och träning några gånger i veckan.",
  ],
  rows: [
    { goal: "Gå ner i vikt", women: "1 600–1 900", men: "2 000–2 400" },
    { goal: "Behålla vikten", women: "2 000–2 300", men: "2 400–2 800" },
    { goal: "Gå upp lite", women: "2 300–2 700", men: "2 700–3 200" },
  ],
  notes: [
    "För många kvinnor gäller ca 1 800 kcal om man vill gå ner i vikt. Män behöver ungefär 400–600 kcal mer per dag i alla tre fallen.",
    "Att gå ner i vikt brukar räknas som ett underskott på ca 300–500 kcal per dag jämfört med det man behöver för att behålla vikten. Det ger ungefär 0,25–0,5 kg i veckan.",
    "Att gå upp lite, till exempel i muskler tillsammans med styrketräning, brukar räknas som ett överskott på ca 250–500 kcal per dag.",
    "Den som sitter still mycket hamnar i nedre delen av spannen. Den som tränar hårt eller har ett fysiskt jobb hamnar i övre delen, eller över.",
    "Behöver du få i dig mer energi kan du ta en proteindrink före och efter träningen. Det är ett enkelt sätt att få i sig mer kcal och protein utan att äta större portioner.",
    "För en egen uppskattning finns formler som Mifflin–St Jeor, som räknar med vikt, längd, ålder, kön och aktivitetsnivå.",
    "Recepten är gjorda för ca 1 650 kcal om dagen. Som medlem kan du välja större portioner under Mitt konto. Då får recepten, veckan och inköpslistan mer kolhydrater och lite mer protein.",
  ],
  source: {
    label: "Nordiska näringsrekommendationer (NNR 2023) hos Livsmedelsverket",
    url: "https://www.livsmedelsverket.se/matvanor-halsa--miljo/kostrad/naringsrekommendationer",
  },
} as const;
