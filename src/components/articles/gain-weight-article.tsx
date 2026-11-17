import { TrendingUp } from "lucide-react";
import Link from "next/link";

import {
  ArticleCallout,
  ArticleList,
  ArticlePage,
  ArticleSection,
} from "@/components/articles/article-page";
import { ROUTES } from "@/lib/routes";

// Artikeln om undervikt och att gå upp i vikt (/artiklar/ga-upp-i-vikt).
// Sammanfattningen på startsidan ligger i
// src/components/landing/articles-section.tsx. Ändras budskapet här, ändra
// där också.

/** WHO:s faktablad om undernäring, som BMI-gränsen och riskerna bygger på. */
const WHO_SOURCE_URL =
  "https://www.who.int/news-room/fact-sheets/detail/malnutrition";

const RISKS = [
  "Du kan bli trött, frysa lätt och ha svårt att orka",
  "Immunförsvaret kan bli sämre, så att du blir sjuk oftare",
  "Musklerna kan bli svagare",
  "Skelettet kan bli skörare, med ökad risk för benskörhet",
  "Hormonerna kan påverkas, till exempel så att mensen blir oregelbunden eller uteblir",
  "Kroppen kan få brist på vitaminer och mineraler",
] as const;

const EATING_TIPS = [
  {
    title: "Ät oftare",
    text: "Tre måltider och två till tre mellanmål om dagen gör det lättare att få i sig mer, utan att varje portion behöver bli enorm.",
  },
  {
    title: "Välj energität och näringsrik mat",
    text: "Nötter, nötsmör, frön, avokado, olivolja, fullfet yoghurt, ost, ägg, lax och havregryn ger mycket energi och näring i en liten mängd.",
  },
  {
    title: "Lägg till i stället för att äta mer",
    text: "En klick smör i gröten, olivolja på grönsakerna, nötter i yoghurten eller ost på mackan. Små tillägg som ger extra energi utan att portionen växer.",
  },
  {
    title: "Drick en del av energin",
    text: "En smoothie med banan, havre, yoghurt och jordnötssmör, eller ett glas mjölk till maten, är lättare att få i sig än en extra måltid.",
  },
  {
    title: "Ta protein i varje måltid",
    text: "Musklerna behöver protein för att växa. Kyckling, fisk, ägg, kvarg, bönor och linser är bra källor.",
  },
  {
    title: "Drick inte precis före maten",
    text: "Mycket vatten före eller under måltiden kan fylla magen. Drick hellre mellan måltiderna.",
  },
] as const;

const TRAINING_TIPS = [
  "Satsa på styrketräning två till fyra gånger i veckan",
  "Öka vikterna eller antalet repetitioner successivt",
  "Ät något med protein och kolhydrater efter passet",
  "Låt kondition vara ett komplement, inte huvudsaken",
  "Ge kroppen vilodagar, det är då musklerna byggs upp",
] as const;

const SEEK_HELP = [
  "Du går ner i vikt utan att försöka",
  "Du har tappat aptiten under en längre tid",
  "Du har ont i magen, diarré eller andra besvär när du äter",
  "Du tänker mycket på mat, vikt eller kropp, eller känner ångest kring att äta",
] as const;

/** Hela artikeln om att gå upp i vikt. */
export function GainWeightArticle() {
  return (
    <ArticlePage
      icon={TrendingUp}
      label="Vikt"
      title="Hur går man upp i vikt på ett hälsosamt sätt?"
      image={{ src: "/site/hur-gar-upp-halsosamt-1000.jpg" }}
      intro={
        <>
          <p>
            Det mesta som skrivs om vikt handlar om att gå ner. Men för många är
            problemet det motsatta: de har svårt att gå upp, eller äter mindre
            än kroppen behöver.
          </p>
          <p className="font-medium">
            Att vara underviktig är inte heller hälsosamt. Kroppen behöver
            tillräckligt med energi och näring för att fungera, orka och bygga
            muskler.
          </p>
        </>
      }
      action={{ href: ROUTES.training, label: "Se träningsuppläggen" }}
      note={
        <p>
          Artikeln är allmän information och ersätter inte råd från läkare eller
          dietist. Går du ner i vikt utan att veta varför, prata med
          vårdcentralen. BMI-gränsen och riskerna bygger på{" "}
          <a href={WHO_SOURCE_URL}>WHO:s faktablad om undernäring</a>. Läs också{" "}
          <Link href={ROUTES.weightHealthArticle}>
            om hur vikten påverkar hälsan
          </Link>
          .
        </p>
      }
    >
      <ArticleSection id="vad-ar-undervikt" title="Vad är undervikt?">
        <p>
          För vuxna brukar undervikt räknas från BMI under 18,5. Precis som vid
          övervikt är BMI ett grovt mått. Vissa är naturligt smala och mår bra,
          medan andra har en normal vikt men ändå äter för lite för att orka med
          träning och vardag.
        </p>
        <p>
          Undervikt kan bero på många saker: att man har en snabb
          ämnesomsättning, rör sig mycket, har liten aptit, är stressad eller
          har en sjukdom. Det kan också hänga ihop med ätstörningar.
        </p>
      </ArticleSection>

      <ArticleSection
        id="darfor-viktigt"
        title="Varför är det viktigt att inte väga för lite?"
      >
        <p>
          När kroppen inte får tillräckligt med energi under en längre tid
          börjar den spara. Det märks på flera sätt:
        </p>
        <ArticleList items={RISKS} />
      </ArticleSection>

      <ArticleSection
        id="energioverskott"
        number={1}
        title="Grunden: lite mer energi än du gör av med"
      >
        <p>
          För att gå upp i vikt behöver kroppen få i sig mer energi än den
          förbrukar. Det låter enkelt, men för den som har liten aptit eller rör
          sig mycket kan det vara en utmaning.
        </p>
        <p>
          Målet är inte att äta så mycket som möjligt av vad som helst. Om du
          bara äter godis, chips och snabbmat går du kanske upp i vikt, men
          kroppen får inte den näring den behöver. Sikta på ett lagom överskott
          och mat som ger både energi och näring.
        </p>
      </ArticleSection>

      <ArticleSection
        id="matvanor"
        number={2}
        title="Tips för att få i dig mer, på ett bra sätt"
      >
        <ul className="grid gap-4 sm:grid-cols-2">
          {EATING_TIPS.map(({ title, text }) => (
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
        title="Träna styrka för att bygga muskler"
      >
        <p>
          Många som vill gå upp i vikt är rädda att träningen ska göra av med
          det de äter. Men rätt träning hjälper dig att gå upp på ett bra sätt.
          Med styrketräning går överskottet till muskler i stället för bara
          fett, och aptiten blir ofta bättre.
        </p>
        <ArticleList items={TRAINING_TIPS} />
        <p>
          Tränar du mycket kondition, till exempel löpning, behöver du äta ännu
          mer för att täcka det du gör av med.
        </p>
      </ArticleSection>

      <ArticleSection id="ge-det-tid" number={4} title="Ge det tid">
        <p>
          Att gå upp i vikt kan ta lika lång tid som att gå ner. Musklerna växer
          långsamt, och kroppen behöver vänja sig vid att äta mer. Förändringen
          märks oftast efter några veckor eller månader, inte dagar.
        </p>
        <p>
          Sov ordentligt, försök hantera stress och ha mat lätt tillgänglig: en
          påse nötter i väskan, frukt på jobbet och färdiglagade lådor i frysen
          gör det enklare att äta även när du inte känner dig hungrig.
        </p>
      </ArticleSection>

      <ArticleSection id="sok-hjalp" number={5} title="När ska du söka hjälp?">
        <p>Prata med vårdcentralen om:</p>
        <ArticleList items={SEEK_HELP} />
        <p>
          Känner du igen dig i den sista punkten kan du också vända dig till
          Frisk & Fri, Riksföreningen mot ätstörningar, som har stödlinje, chatt
          och mejl.
        </p>
      </ArticleSection>

      <ArticleSection id="sammanfattning" title="Det viktigaste att komma ihåg">
        <ArticleCallout>
          Att gå upp i vikt handlar om att ge kroppen mer av det den behöver,
          inte bara mer mat.
        </ArticleCallout>
        <p>
          Ät oftare, välj näringsrik mat med mycket energi, träna styrka och ge
          det tid. En stark kropp med energi att orka är ett bättre mål än en
          viss siffra på vågen.
        </p>
      </ArticleSection>
    </ArticlePage>
  );
}
