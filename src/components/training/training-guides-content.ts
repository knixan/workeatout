// Träningsguiderna från v1 (src/data/training.ts), ordagrant. Statiskt
// innehåll för träningssidan (#34) – bara utvecklare ändrar det.

import type { RecipeGuide as Guide } from "@/components/recipes/recipe-guides-content";

export const TRAINING_USAGE_GUIDE: Guide = {
  title: "Så använder du schemat",
  paragraphs: [
    "Välj den målsättning som passar dig bäst och följ upplägget för det antal dagar du realistiskt kan träna. Du behöver inte göra alla nio program. Varje program är ett eget veckoschema med fokus på hela kroppen och extra prioritet på rumpa och ben.",
    "Rumpa/ben tränas ungefär 2–3 gånger i veckan i samtliga upplägg. Överkroppen får minst ett tydligt pass i veckan och ofta även indirekt träning i helkroppspassen.",
    "Standardupplägg: sikta oftast på 3 × 12 repetitioner. För tyngre basövningar fungerar 3 × 8–12 bra. När du klarar övre delen av repetitionsspannet med god teknik kan du höja vikten lite.",
    "Välj en vikt där de sista 2–3 repetitionerna känns utmanande men där du fortfarande kan hålla god teknik. Avsluta normalt setet med cirka 1–3 repetitioner kvar i reserv.",
    "Värm upp 5–8 minuter på gåband eller cykel och gör 1–2 lättare uppvärmningsset före den första tyngre övningen för en muskelgrupp.",
    "Vila cirka 60–90 sekunder mellan vanliga set. Vid tunga knäböj, benpress och höftlyft kan du vila 90–150 sekunder. I cirkel-/supersetuppläggen: växla övningarna med kort övergång och vila sedan 60–90 sekunder efter paret.",
  ],
};

export const TRAINING_GUIDES: readonly Guide[] = [
  {
    title: "Viktigt om fettförbränning och resultat",
    paragraphs: [
      "Styrketräning hjälper dig att behålla och bygga muskler medan du arbetar mot en lägre fettmassa. Fettminskning sker över hela kroppen och påverkas framför allt av energiintag, vardagsrörelse, sömn och kontinuitet – det går inte att punktförbränna fett från exempelvis mage eller lår. Gåbandet är ett komplement, inte ett måste.",
      "Det finns inget särskilt träningsupplägg som bara gäller kvinnor. Övningarna här prioriterar rumpa och ben utifrån dina önskemål, men principerna för styrka och muskeluppbyggnad är desamma.",
    ],
  },
  {
    title: "Gåband – så kan du lägga upp det",
    paragraphs: [
      "Lugn/medelintensiv gång: 10–20 minuter efter styrkan. Välj ett tempo där du blir varm och andfådd men fortfarande kan prata i korta meningar.",
      "Lutningsgång: 10–15 minuter med lätt till måttlig lutning. Börja lågt och öka bara om gångsteget känns naturligt och du inte behöver hänga i räckena.",
      "Intervaller: 5 minuter lugnt, därefter 6–8 rundor med 1 minut rask gång och 1–2 minuter lugnare gång, avsluta 3–5 minuter lugnt.",
      "Öka hellre tiden gradvis än att börja med hög lutning eller mycket hög fart. Anpassa efter kondition, knän, höfter och dagsform.",
    ],
  },
  {
    title: "Progression – så utvecklas du",
    paragraphs: [
      "Vecka 1–2: lär in övningarna, hitta rätt maskininställningar och välj vikter som känns hanterbara. Du behöver inte träna till failure.",
      "När du klarar alla set med 12 bra repetitioner och fortfarande har lite kvar i tanken: höj vikten minsta möjliga steg nästa gång. Om tekniken försämras, sänk vikten.",
      "Skriv gärna upp vikt och repetitioner. Små förbättringar över tid är målet – inte att slå rekord varje pass.",
      "Efter 6–8 veckor kan du byta ut någon variant, exempelvis goblet squat mot benpress eller step-up mot utfall, men behåll grundrörelserna.",
    ],
  },
  {
    title: "Återhämtning och anpassning",
    paragraphs: [
      "Ha minst en vilodag eller en lättare dag när du känner dig sliten. Muskeluppbyggnad sker också under återhämtningen.",
      "Vid skarp smärta, yrsel eller obehag som inte känns normalt: avbryt övningen. Anpassa rörelseutslag och belastning efter din kropp.",
      "Om du är nybörjare, återkommer efter uppehåll, är gravid/nyförlöst eller har skada/sjukdom: börja med färre set och stäm av lämplig nivå med vårdpersonal eller fysioterapeut vid behov.",
      "Du behöver inte genomföra alla pass till varje pris. Ett hållbart schema du kan följa över tid ger bättre förutsättningar än ett alltför tufft schema.",
    ],
  },
];

export const TRAINING_NOTE =
  "Träningsunderlag – anpassa vikter och träningsmängd efter dagsform";
