import { Flame } from "lucide-react";

import {
  ArticleCallout,
  ArticlePage,
  ArticleSection,
} from "@/components/articles/article-page";
import { ROUTES } from "@/lib/routes";

// Artikeln "Vad är en kcal?" (/artiklar/vad-ar-en-kcal). Sammanfattningen på
// startsidan ligger i src/components/landing/articles-section.tsx. Ändras
// budskapet här, ändra där också.

const ENERGY_PER_GRAM = [
  { nutrient: "Fett", kcal: "ca 9 kcal" },
  { nutrient: "Kolhydrater", kcal: "ca 4 kcal" },
  { nutrient: "Protein", kcal: "ca 4 kcal" },
] as const;

const ALTERNATIVES = [
  {
    title: "Kanelbulle",
    kcal: "Ca 300 kcal.",
    text: "Ger framför allt snabba kolhydrater och fett. Innehåller ofta relativt lite protein och fibrer. Kan ge energi snabbt, men mättnaden kan bli kortvarig.",
  },
  {
    title: "Yoghurt med blåbär",
    kcal: "Ca 250–300 kcal, beroende på mängd och yoghurt.",
    text: "Ger protein, kalcium, vitaminer, mineraler och fibrer. Kan ge bättre mättnad och ett jämnare energiintag.",
  },
  {
    title: "En näringsrik måltid",
    kcal: "Ca 300 kcal.",
    text: "Med till exempel kyckling, quinoa och grönsaker får kroppen protein, fibrer, vitaminer och mineraler.",
  },
] as const;

const SWAP_EFFECTS = [
  {
    title: "Du kan hålla dig mätt längre.",
    text: "Proteinet i yoghurten bidrar till mättnad. Blåbären tillför fibrer och volym. Det kan göra att du inte blir hungrig lika snabbt.",
  },
  {
    title: "Du får i dig mer näring.",
    text: "Yoghurt bidrar bland annat med protein och kalcium. Blåbär innehåller fibrer och olika växtämnen. Kanelbullen bidrar främst med energi från mjöl, socker och fett.",
  },
  {
    title: "Du kan få ett jämnare blodsockersvar.",
    text: "En måltid med protein och fibrer kan ge en långsammare blodsockerhöjning än ett mer sockerrikt och fiberfattigt alternativ. Hur stor skillnaden blir beror på mängd och sammansättning.",
  },
  {
    title: "Du ger kroppen andra byggstenar.",
    text: "Kroppen behöver inte bara energi. Den behöver också protein för musklerna, fett för bland annat hormoner och upptag av vitaminer, och vitaminer och mineraler för många viktiga funktioner.",
  },
] as const;

const FOODS = [
  { food: "Vitt bröd", gives: "Energi, främst kolhydrater" },
  { food: "Fullkornsbröd", gives: "Kolhydrater, fibrer och mineraler" },
  { food: "Vanlig pasta", gives: "Energi och kolhydrater" },
  { food: "Fullkornspasta", gives: "Mer fibrer och ofta bättre mättnad" },
  { food: "Kanelbulle", gives: "Energi från kolhydrater och fett" },
  {
    food: "Yoghurt och blåbär",
    gives: "Protein, fibrer och mikronäringsämnen",
  },
] as const;

const PEOPLE = [
  {
    title: "Person A: kalorier med mindre näring",
    foods: [
      "Vitt bröd",
      "Vanlig pasta med enkel sås",
      "Kanelbullar",
      "Söta mellanmål",
    ],
  },
  {
    title: "Person B: kalorier med mer näring",
    foods: [
      "Proteinrika måltider",
      "Grönsaker",
      "Bär och frukt",
      "Fullkornsprodukter",
      "Yoghurt, nötter och bra fettkällor",
    ],
  },
] as const;

/** Hela artikeln om kcal. */
export function KcalArticle() {
  return (
    <ArticlePage
      icon={Flame}
      label="Kost"
      title="Vad är en kcal? Och spelar det någon roll vad vi äter, även om kalorimängden är densamma?"
      image={{ src: "/site/blueberry-1000.jpg" }}
      intro={
        <>
          <p>
            Vi hör ofta att det handlar om att äta rätt mängd kalorier för att
            må bra, hålla vikten eller gå ner i vikt. Men vad betyder egentligen
            kcal? Och är det någon skillnad på att få i sig 300 kcal från en
            kanelbulle jämfört med 300 kcal från yoghurt, blåbär och nötter?
          </p>
          <p className="font-medium">
            Svaret är ja! Även om kalorimängden är densamma kan kroppen reagera
            väldigt olika beroende på vad vi äter.
          </p>
        </>
      }
      action={{ href: ROUTES.recipes, label: "Utforska recepten" }}
      note="Siffrorna i artikeln är ungefärliga och varierar med råvara, märke och portion. Artikeln är allmän information och ersätter inte råd från dietist eller läkare."
    >
      <ArticleSection id="vad-ar-en-kcal" title="Vad är en kcal?">
        <p>
          Kcal står för kilokalori och är ett mått på hur mycket energi maten
          innehåller. Kroppen behöver energi för att fungera, till allt från att
          andas och hålla kroppstemperaturen till att tänka, röra på sig och
          bygga upp muskler.
        </p>
        <p>
          All mat innehåller olika mängder energi. Fett innehåller mer än
          dubbelt så mycket energi per gram som protein och kolhydrater.
        </p>
        <dl className="grid grid-cols-3 gap-3">
          {ENERGY_PER_GRAM.map(({ nutrient, kcal }) => (
            <div
              key={nutrient}
              className="flex flex-col items-center rounded-xl bg-surface-2 px-2 py-4 text-center"
            >
              <dt className="text-sm text-muted-foreground">
                1 g {nutrient.toLowerCase()}
              </dt>
              <dd className="mt-1 font-heading text-lg font-semibold">
                {kcal}
              </dd>
            </div>
          ))}
        </dl>
        <p>
          Men kalorier berättar inte hela historien. Två livsmedel kan innehålla
          lika mycket energi men ge kroppen helt olika näring.
        </p>
      </ArticleSection>

      <ArticleSection
        id="samma-kcal"
        title="Samma kcal, men helt olika innehåll"
      >
        <p>
          Tänk dig att du har 300 kcal att välja mellan. Du kan få dem från en
          kanelbulle, en portion yoghurt med blåbär eller en måltid med bra
          proteiner, fibrer och nyttiga fetter.
        </p>
        <ol className="grid gap-4 sm:grid-cols-3">
          {ALTERNATIVES.map(({ title, kcal, text }, index) => (
            <li
              key={title}
              className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm"
            >
              <p className="text-sm text-muted-foreground">
                Alternativ {index + 1}
              </p>
              <h3 className="mt-1 font-heading text-lg font-semibold">
                {title}
              </h3>
              <p className="mt-1 text-sm font-medium text-secondary">{kcal}</p>
              <p className="mt-2 text-sm leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>
        <p>
          Poängen är att kalorimängden kan vara densamma, men näringsinnehållet
          skiljer sig mycket.
        </p>
      </ArticleSection>

      <ArticleSection
        id="byt-kanelbullen"
        title="Vad händer om vi byter ut kanelbullen mot yoghurt och blåbär?"
      >
        <p>
          Det här är en av de mest intressanta jämförelserna. Om du brukar äta
          en kanelbulle till mellanmål och i stället väljer yoghurt med blåbär
          kan flera saker hända:
        </p>
        <ol className="flex flex-col gap-5">
          {SWAP_EFFECTS.map(({ title, text }, index) => (
            <li key={title} className="flex gap-4">
              <span
                aria-hidden
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-heading font-semibold text-secondary-foreground"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="font-heading font-semibold">{title}</h3>
                <p className="mt-1">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </ArticleSection>

      <ArticleSection
        id="brod-och-pasta"
        title="Är bröd, pasta och vete onyttigt?"
      >
        <p>
          Nej! Det är viktigt att inte dela in all mat i nyttig och onyttig.
          Bröd och pasta kan absolut vara en del av en hälsosam kost. Däremot
          spelar sorten roll, och vad du äter tillsammans med dem.
        </p>
        <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
          {FOODS.map(({ food, gives }) => (
            <div
              key={food}
              className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:gap-4"
            >
              <dt className="shrink-0 font-medium sm:w-44">{food}</dt>
              <dd className="text-muted-foreground">{gives}</dd>
            </div>
          ))}
        </dl>
        <p>
          Det handlar alltså inte om att sluta äta pasta eller bröd. Det handlar
          om att skapa en bra balans och välja mat som ger kroppen mer än bara
          energi.
        </p>
      </ArticleSection>

      <ArticleSection
        id="recepten-i-appen"
        title="Varför är recepten i appen ett bättre alternativ?"
      >
        <p>
          När vi väljer recept med bra råvaror, protein, grönsaker, fibrer och
          nyttiga fetter ger vi kroppen en större variation av näringsämnen.
          Tänk dig två personer som båda äter 2 000 kcal under en dag.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {PEOPLE.map(({ title, foods }) => (
            <li
              key={title}
              className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm"
            >
              <h3 className="font-heading font-semibold">{title}</h3>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm">
                {foods.map((food) => (
                  <li key={food} className="pl-1">
                    {food}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p>
          Båda kan få i sig lika mycket energi, men person B kan få i sig mer
          protein, fibrer, vitaminer och mineraler. Det kan också påverka
          mättnad, matsmältning, blodsocker och hur lätt det är att hålla en
          balanserad kost över tid.
        </p>
        <p>
          Det betyder inte att person A automatiskt går upp mer i vikt.
          Förändringar i kroppsvikt påverkas framför allt av energibalansen över
          tid. Men matens kvalitet har stor betydelse för hälsan.
        </p>
      </ArticleSection>

      <ArticleSection
        id="ata-smartare"
        title="Det handlar inte om att äta mindre, utan om att äta smartare"
      >
        <p>
          En vanlig missuppfattning är att hälsosam mat alltid måste innehålla
          färre kalorier. Så är det inte.
        </p>
        <p>
          Du kan äta en måltid på 500 kcal som innehåller mycket protein, fibrer
          och näringsämnen. Du kan också äta ett bakverk på 500 kcal som
          innehåller betydligt mindre av dem. Det viktiga är vad kroppen får ut
          av maten.
        </p>
        <p>
          Att byta ut vissa mellanmål, välja mer näringsrika råvaror och laga
          mat med bra balans kan göra stor skillnad för hur du mår.
        </p>
        <p>
          Och kom ihåg: det finns absolut plats för en kanelbulle också!
          Hälsosamma vanor handlar inte om förbud eller dåligt samvete, utan om
          helheten över tid.
        </p>
      </ArticleSection>

      <ArticleSection
        id="viktigaste-skillnaden"
        title="Den viktigaste skillnaden"
      >
        <ArticleCallout>
          Kcal berättar hur mycket energi maten ger. Näringsinnehållet berättar
          vad maten ger kroppen.
        </ArticleCallout>
        <p>
          Därför är två livsmedel med samma kalorimängd inte nödvändigtvis
          likvärdiga. När du väljer recept med bra råvaror ger du kroppen bättre
          förutsättningar att få i sig det den behöver, samtidigt som du får den
          energi som krävs för att orka med vardagen.
        </p>
        <p className="font-medium">
          Ät för att ge kroppen energi, näring och välmående, inte bara för att
          räkna kalorier.
        </p>
      </ArticleSection>
    </ArticlePage>
  );
}
