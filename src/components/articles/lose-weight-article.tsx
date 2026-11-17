import { TrendingDown } from "lucide-react";
import Link from "next/link";

import {
  ArticleCallout,
  ArticleList,
  ArticlePage,
  ArticleSection,
} from "@/components/articles/article-page";
import { ROUTES } from "@/lib/routes";

// Artikeln om övervikt och viktnedgång (/artiklar/ga-ner-i-vikt).
// Sammanfattningen på startsidan ligger i
// src/components/landing/articles-section.tsx. Ändras budskapet här, ändra
// där också.

/** WHO:s faktablad om övervikt och fetma, som BMI-gränserna kommer från. */
const WHO_SOURCE_URL =
  "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight";

const CAUSES = [
  "Matvanor och hur mycket energi vi får i oss",
  "Hur mycket vi rör på oss i vardagen",
  "Sömn och stress",
  "Gener och ärftlighet",
  "Mediciner och vissa sjukdomar",
  "Livssituation, ekonomi och tid",
] as const;

const FOOD_HABITS = [
  {
    title: "Fyll halva tallriken med grönsaker",
    text: "Grönsaker ger volym, fibrer och näring men relativt lite energi. Det gör att du kan äta dig mätt utan att få i dig lika mycket kcal.",
  },
  {
    title: "Ta med protein i varje måltid",
    text: "Fisk, kyckling, ägg, bönor, linser, kvarg och yoghurt bidrar till mättnad och hjälper kroppen att behålla musklerna när du går ner i vikt.",
  },
  {
    title: "Välj fullkorn",
    text: "Fullkornsbröd, fullkornspasta, havre och råris mättar längre än de vita varianterna.",
  },
  {
    title: "Ät regelbundet",
    text: "Frukost, lunch, middag och ett eller två mellanmål gör det lättare att undvika att bli vrålhungrig och småäta på kvällen.",
  },
  {
    title: "Tänk på drycken",
    text: "Läsk, juice, söta kaffedrycker och alkohol ger mycket energi utan att mätta. Vatten är det enklaste bytet.",
  },
  {
    title: "Ät långsamt och utan skärm",
    text: "Det tar en stund innan kroppen känner att den är mätt. Ät i lugn och ro och lägg märke till maten.",
  },
] as const;

const MOVEMENT = [
  "Styrketräning hjälper kroppen att behålla musklerna",
  "Konditionsträning stärker hjärtat och ökar energiförbrukningen",
  "Vardagsrörelse, som promenader och trappor, gör stor skillnad över tid",
  "Träning förbättrar sömn, humör och blodsocker, även innan vågen ändras",
] as const;

const PITFALLS = [
  {
    title: "Extremdieter",
    text: "Mycket lite mat ger ofta snabb viktnedgång i början, men är svårt att hålla. Kroppen tappar också muskler, och många går upp igen.",
  },
  {
    title: "Förbjuden mat",
    text: "När något blir förbjudet blir det ofta ännu mer lockande. Det finns plats för fredagsmys och kanelbullar även när du vill gå ner i vikt.",
  },
  {
    title: "Att väga sig varje dag",
    text: "Vikten varierar naturligt från dag till dag med vätska, salt och mat i magen. Titta hellre på hur vikten utvecklas över flera veckor.",
  },
  {
    title: "Allt eller inget",
    text: "En dag med mer mat förstör ingenting. Det är det du gör för det mesta som räknas, inte det du gör ibland.",
  },
] as const;

/** Hela artikeln om att gå ner i vikt. */
export function LoseWeightArticle() {
  return (
    <ArticlePage
      icon={TrendingDown}
      label="Vikt"
      title="Övervikt och viktnedgång: vad ska man tänka på?"
      image={{
        src: "/site/overvikt-och-viktnedgang-1000.jpg",
        position: "70% 50%",
      }}
      intro={
        <>
          <p>
            Många vill gå ner i vikt, men det är lätt att gå vilse bland dieter,
            snabba lösningar och motstridiga råd. Vad fungerar egentligen? Och
            hur gör man för att resultatet ska hålla?
          </p>
          <p className="font-medium">
            Hållbar viktnedgång handlar inte om att äta så lite som möjligt. Det
            handlar om vanor som du kan leva med, länge.
          </p>
        </>
      }
      action={{ href: ROUTES.recipes, label: "Utforska recepten" }}
      note={
        <p>
          Artikeln är allmän information och ersätter inte råd från läkare eller
          dietist. Har du en sjukdom, tar mediciner eller har mycket övervikt,
          prata med vårdcentralen innan du gör stora förändringar. BMI-gränserna
          kommer från{" "}
          <a href={WHO_SOURCE_URL}>WHO:s faktablad om övervikt och fetma</a>.
          Läs också{" "}
          <Link href={ROUTES.weightHealthArticle}>
            om hur vikten påverkar hälsan
          </Link>
          .
        </p>
      }
    >
      <ArticleSection id="vad-ar-overvikt" title="Vad är övervikt?">
        <p>
          Övervikt innebär att kroppen har lagrat mer fett än vad som är bra för
          hälsan. Ett vanligt sätt att mäta det är BMI, som räknas ut från längd
          och vikt. Enligt WHO har en vuxen övervikt vid BMI 25 eller mer, och
          fetma vid BMI 30 eller mer.
        </p>
        <p>
          BMI är ett grovt mått. Det skiljer inte på muskler och fett och säger
          inget om var på kroppen fettet sitter. Midjemåttet, blodtrycket,
          blodsockret och hur du orkar i vardagen säger ofta lika mycket om
          hälsan.
        </p>
      </ArticleSection>

      <ArticleSection id="varfor" title="Varför går vi upp i vikt?">
        <p>
          Kort sagt: när vi under en längre tid får i oss mer energi än kroppen
          gör av med, sparas överskottet som fett. Men bakom det finns många
          saker som påverkar:
        </p>
        <ArticleList items={CAUSES} />
        <p>
          Övervikt handlar alltså inte om dålig karaktär eller brist på
          viljestyrka. Det är bra att veta, för skam gör det sällan lättare att
          ändra sina vanor.
        </p>
      </ArticleSection>

      <ArticleSection
        id="energibalans"
        number={1}
        title="Grunden: ett litet energiunderskott"
      >
        <p>
          För att gå ner i vikt behöver kroppen få i sig lite mindre energi än
          den gör av med, under en längre tid. Då hämtar den energi från
          fettlagren.
        </p>
        <p>
          Underskottet behöver inte vara stort. Ett litet underskott som du
          klarar varje vecka ger bättre resultat än ett stort som du bara orkar
          med i några dagar. Ett långsamt tempo gör det också lättare för
          kroppen att behålla musklerna.
        </p>
      </ArticleSection>

      <ArticleSection
        id="matvanor"
        number={2}
        title="Matvanor som gör det lättare"
      >
        <p>
          Det enklaste sättet att äta mindre energi är att äta mat som mättar
          bra. Då behöver du inte gå hungrig.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {FOOD_HABITS.map(({ title, text }) => (
            <li
              key={title}
              className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm"
            >
              <h3 className="font-heading font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed">{text}</p>
            </li>
          ))}
        </ul>
      </ArticleSection>

      <ArticleSection
        id="traning"
        number={3}
        title="Rör på dig, men inte bara för kalorierna"
      >
        <p>
          Träning gör av med energi, men det är lätt att överskatta hur mycket.
          Ett träningspass väger sällan upp för en stor portion extra mat. Det
          betyder inte att träningen är oviktig, tvärtom:
        </p>
        <ArticleList items={MOVEMENT} />
        <p>
          Välj något du tycker om. Den bästa träningen är den du faktiskt
          fortsätter med.
        </p>
      </ArticleSection>

      <ArticleSection
        id="somn-och-stress"
        number={4}
        title="Glöm inte sömn och stress"
      >
        <p>
          När vi sover för lite påverkas de hormoner som styr hunger och
          mättnad. Många blir sugnare på snabb energi och söta saker efter en
          dålig natt. Långvarig stress kan ge samma effekt, och gör det dessutom
          svårare att orka laga mat och träna.
        </p>
        <p>
          Att prioritera sömnen och hitta sätt att varva ner är därför en del av
          viktnedgången, inte något vid sidan om.
        </p>
      </ArticleSection>

      <ArticleSection id="fallgropar" number={5} title="Vanliga fallgropar">
        <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
          {PITFALLS.map(({ title, text }) => (
            <div key={title} className="flex flex-col gap-1 px-4 py-3">
              <dt className="font-heading font-semibold">{title}</dt>
              <dd className="text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </ArticleSection>

      <ArticleSection id="borja-smatt" number={6} title="Börja smått">
        <p>
          Du behöver inte ändra allt på en gång. Välj en eller två saker att
          börja med, till exempel att ta en extra portion grönsaker till
          middagen eller att gå en promenad efter lunch. När det har blivit en
          vana kan du lägga till nästa.
        </p>
        <p>
          Följ gärna andra saker än vikten också: hur du sover, hur du orkar,
          hur kläderna sitter och hur träningen går.
        </p>
      </ArticleSection>

      <ArticleSection id="sammanfattning" title="Det viktigaste att komma ihåg">
        <ArticleCallout>
          Gå ner i vikt i en takt du kan leva med. Det som fungerar i längden är
          vanor, inte dieter.
        </ArticleCallout>
        <p>
          Ät mat som mättar, rör på dig, sov ordentligt och var snäll mot dig
          själv när det inte går som planerat. Och kom ihåg att hälsa är mer än
          en siffra på vågen.
        </p>
      </ArticleSection>
    </ArticlePage>
  );
}
