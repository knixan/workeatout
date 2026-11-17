import { Scale } from "lucide-react";

import {
  ArticleCallout,
  ArticleList,
  ArticlePage,
  ArticleSection,
} from "@/components/articles/article-page";
import { ROUTES } from "@/lib/routes";

// Artikeln om att behålla vikten (/artiklar/behalla-vikten). Sammanfattningen
// på startsidan ligger i src/components/landing/articles-section.tsx. Ändras
// budskapet här, ändra där också.

/** Livsmedelsverkets kostråd, som tallriksmodellen kommer från. */
const LIVSMEDELSVERKET_URL =
  "https://www.livsmedelsverket.se/matvanor-halsa--miljo/kostrad/";

const PLATE = [
  {
    share: "Ungefär hälften",
    part: "Grönsaker och rotfrukter",
    text: "Ger fibrer, vitaminer, mineraler och volym.",
  },
  {
    share: "Ungefär en fjärdedel",
    part: "Potatis, pasta, ris eller bröd",
    text: "Gärna fullkorn. Ger energi och mättnad.",
  },
  {
    share: "Ungefär en fjärdedel",
    part: "Protein",
    text: "Fisk, kyckling, kött, ägg, bönor, linser eller tofu.",
  },
] as const;

const BALANCE = [
  {
    title: "Det mesta, för det mesta",
    text: "Ät näringsrikt för det mesta, och njut av fika, godis och festmat ibland. Ingen enskild måltid avgör vikten.",
  },
  {
    title: "Fortsätt som vanligt",
    text: "Har du ätit mycket en dag behöver du inte svälta dig nästa. Ät som vanligt igen, så jämnar det ut sig.",
  },
  {
    title: "Ät regelbundet",
    text: "Regelbundna måltider gör det lättare att lyssna på hunger och mättnad, och att undvika att bli så hungrig att du äter mer än du tänkt.",
  },
  {
    title: "Planera veckans mat",
    text: "När du vet vad du ska äta blir det lättare att handla rätt och undvika snabba lösningar när du är trött och hungrig.",
  },
] as const;

const HABITS = [
  "Rör på dig varje dag, och träna gärna styrka minst två gånger i veckan",
  "Sov ordentligt, eftersom sömnbrist ökar suget efter snabb energi",
  "Hitta sätt att hantera stress som inte handlar om mat",
  "Var uppmärksam på hur mycket du dricker av läsk, juice och alkohol",
  "Ät i lugn och ro, gärna vid ett bord och utan skärm",
] as const;

const LIFE_CHANGES = [
  "Nytt jobb eller ändrade arbetstider",
  "Skada eller sjukdom som gör att du rör dig mindre",
  "Graviditet och tiden efter",
  "Klimakteriet",
  "Att sluta röka",
  "Att bli äldre, eftersom muskelmassan minskar om vi inte tränar",
] as const;

/** Hela artikeln om att behålla vikten. */
export function MaintainWeightArticle() {
  return (
    <ArticlePage
      icon={Scale}
      label="Vikt"
      title="Hur behåller man vikten? Om balans i kosten och i livet"
      image={{ src: "/site/hur-man-beholler-vikten-1000.jpg" }}
      intro={
        <>
          <p>
            Att behålla vikten låter kanske enklare än att gå ner eller upp. Men
            det är ofta här det blir svårt. Många har gått ner i vikt flera
            gånger, och sedan upp igen.
          </p>
          <p className="font-medium">
            Att behålla vikten handlar inte om att hålla sig strikt. Det handlar
            om balans: i maten, i rörelsen och i hur du tänker.
          </p>
        </>
      }
      action={{ href: ROUTES.recipes, label: "Utforska recepten" }}
      note={
        <p>
          Artikeln är allmän information och ersätter inte råd från läkare eller
          dietist. Tallriksmodellen kommer från{" "}
          <a href={LIVSMEDELSVERKET_URL}>Livsmedelsverkets kostråd</a>.
        </p>
      }
    >
      <ArticleSection id="energibalans" title="Vad betyder energibalans?">
        <p>
          Vikten är stabil när du över tid får i dig ungefär lika mycket energi
          som kroppen gör av med. Nyckelordet är över tid. Kroppen räknar inte
          per måltid eller per dag, utan över veckor och månader.
        </p>
        <p>
          Det betyder att du inte behöver ha koll på varje kalori. Det viktiga
          är att vanorna för det mesta är i balans.
        </p>
      </ArticleSection>

      <ArticleSection
        id="vikten-varierar"
        number={1}
        title="Vikten varierar, och det är normalt"
      >
        <p>
          Vikten kan skilja sig med något kilo från en dag till en annan, utan
          att du har gått upp eller ner i fett. Salt mat, mycket kolhydrater,
          ett hårt träningspass, mensen eller mat i magen gör att kroppen binder
          mer eller mindre vätska.
        </p>
        <p>
          Väger du dig, gör det hellre någon gång i veckan, vid samma tid på
          dagen, och titta på hur det utvecklas över en månad. Hur kläderna
          sitter och hur du orkar är också bra mått.
        </p>
      </ArticleSection>

      <ArticleSection
        id="tallriksmodellen"
        number={2}
        title="Tallriksmodellen gör det enkelt"
      >
        <p>
          Du behöver inte väga maten för att äta balanserat. Tallriksmodellen
          från Livsmedelsverket är ett enkelt sätt att lägga upp en måltid:
        </p>
        <dl className="grid gap-3 sm:grid-cols-3">
          {PLATE.map(({ share, part, text }) => (
            <div key={part} className="rounded-xl bg-surface-2 p-4">
              <dt>
                <span className="block text-sm text-muted-foreground">
                  {share}
                </span>
                <span className="mt-1 block font-heading text-lg font-semibold text-primary">
                  {part}
                </span>
              </dt>
              <dd className="mt-1 text-sm leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          Tränar du mycket kan du ta mer av potatisen, pastan eller riset.
          Komplettera med lite fett, som olivolja, nötter eller avokado, och
          gärna ett glas vatten eller mjölk.
        </p>
      </ArticleSection>

      <ArticleSection
        id="balans"
        number={3}
        title="Så hittar du balansen i vardagen"
      >
        <ul className="grid gap-4 sm:grid-cols-2">
          {BALANCE.map(({ title, text }) => (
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
        id="vanor"
        number={4}
        title="Vanor som håller vikten stabil"
      >
        <ArticleList items={HABITS} />
        <p>
          Styrketräningen är särskilt viktig. Den hjälper dig att behålla
          musklerna, och musklerna hjälper kroppen att hantera blodsockret och
          orka med vardagen.
        </p>
      </ArticleSection>

      <ArticleSection
        id="nar-livet-andras"
        number={5}
        title="När livet förändras"
      >
        <p>
          Kroppens behov är inte samma hela livet. Vikten kan börja ändra sig
          när förutsättningarna ändras, till exempel vid:
        </p>
        <ArticleList items={LIFE_CHANGES} />
        <p>
          Då kan du behöva justera vanorna lite: äta något mindre, röra dig på
          ett nytt sätt eller hitta nya rutiner. Det är inget misslyckande, bara
          ett tecken på att kroppen och livet har ändrats.
        </p>
      </ArticleSection>

      <ArticleSection id="sammanfattning" title="Det viktigaste att komma ihåg">
        <ArticleCallout>
          Vikten avgörs av vad du gör för det mesta, inte av vad du gör ibland.
        </ArticleCallout>
        <p>
          Ät balanserat utan förbud, rör på dig, sov ordentligt och ge dig själv
          utrymme för både vardagsmat och festmat. Det är så vanor blir
          hållbara.
        </p>
      </ArticleSection>
    </ArticlePage>
  );
}
