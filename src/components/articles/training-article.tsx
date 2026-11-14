import {
  Dumbbell,
  Footprints,
  HeartPulse,
  PersonStanding,
  type LucideIcon,
} from "lucide-react";

import {
  ArticleCallout,
  ArticleList,
  ArticlePage,
  ArticleSection,
} from "@/components/articles/article-page";
import { ROUTES } from "@/lib/routes";

// Artikeln om vad som händer i kroppen vid regelbunden träning
// (/artiklar/vad-hander-nar-vi-tranar). Sammanfattningen på startsidan ligger
// i src/components/landing/articles-section.tsx. Ändras budskapet här, ändra
// där också.

/** WHO:s riktlinjer för fysisk aktivitet (2020), som avsnitt 9 bygger på. */
const WHO_SOURCE_URL =
  "https://www.who.int/news-room/fact-sheets/detail/physical-activity";

const MUSCLE_BENEFITS = [
  "Orka mer i vardagen",
  "Behålla en bra kroppshållning",
  "Minska risken för fall och skador",
  "Skydda och stabilisera lederna",
  "Behålla muskelmassa när vi blir äldre",
  "Klara fysiska utmaningar lättare",
] as const;

const HEART_BENEFITS = [
  "Du kan orka träna längre",
  "Du blir mindre andfådd när du anstränger dig",
  "Hjärtat kan arbeta mer effektivt",
  "Blodtrycket kan förbättras",
  "Risken för hjärt-kärlsjukdom kan minska",
] as const;

const BONE_BENEFITS = [
  "Bättre bentäthet",
  "Starkare skelett",
  "Minskad risk för benskörhet",
  "Bättre balans och stabilitet",
] as const;

const BRAIN_BENEFITS = [
  "Minska upplevelsen av stress",
  "Förbättra humöret",
  "Minska symtom på oro och nedstämdhet",
  "Förbättra koncentration och minne",
  "Bidra till bättre sömn",
  "Ge en ökad känsla av energi och välbefinnande",
] as const;

const TRAINING_TYPES: readonly {
  icon: LucideIcon;
  title: string;
  text: string;
}[] = [
  {
    icon: Dumbbell,
    title: "Styrketräning",
    text: "För att bygga och behålla muskler, stärka skelettet och förbättra kroppens funktion.",
  },
  {
    icon: HeartPulse,
    title: "Konditionsträning",
    text: "För att stärka hjärtat och lungorna och förbättra kroppens förmåga att ta upp syre.",
  },
  {
    icon: PersonStanding,
    title: "Rörlighetsträning",
    text: "För att behålla och förbättra rörligheten och göra det lättare att röra sig obehindrat.",
  },
  {
    icon: Footprints,
    title: "Balans- och stabilitetsträning",
    text: "För att förbättra kroppskontrollen och minska risken för fall.",
  },
];

const PROGRESS = [
  {
    when: "Efter de första träningspassen",
    changes: [
      "Kroppen börjar anpassa sig till belastningen",
      "Musklerna kan kännas trötta och ömma",
      "Humöret kan påverkas positivt",
      "Sömn och återhämtning kan förbättras",
    ],
  },
  {
    when: "Efter några veckor",
    changes: [
      "Nervsystemet blir bättre på att aktivera musklerna",
      "Du kan känna dig starkare",
      "Konditionen kan börja förbättras",
      "Träningen kan kännas lättare",
    ],
  },
  {
    when: "Efter några månader",
    changes: [
      "Muskelstyrkan kan ha ökat tydligt",
      "Konditionen kan ha förbättrats",
      "Kroppens uthållighet och arbetskapacitet ökar",
      "Du kan märka bättre balans och kroppskontroll",
      "Träningen kan ha blivit en naturlig del av vardagen",
    ],
  },
] as const;

const WHO_RECOMMENDATIONS = [
  {
    amount: "150–300 min",
    text: "pulshöjande aktivitet på måttlig intensitet per vecka, eller 75–150 minuter på hög intensitet",
  },
  {
    amount: "2 dagar",
    text: "i veckan, minst, med styrketräning för kroppens större muskelgrupper",
  },
  {
    amount: "Mindre stillasittande",
    text: "försök få in rörelse regelbundet under dagen",
  },
] as const;

const RECOVERY = [
  "Äta tillräckligt med energi",
  "Få i sig protein för musklernas uppbyggnad och reparation",
  "Äta varierat med frukt, grönsaker och fullkorn",
  "Dricka tillräckligt med vatten",
  "Prioritera sömnen",
  "Ge kroppen tid att återhämta sig",
] as const;

/** Hela artikeln om träning. */
export function TrainingArticle() {
  return (
    <ArticlePage
      icon={Dumbbell}
      label="Träning"
      title="Vad händer egentligen med kroppen när vi tränar regelbundet?"
      image={{ src: "/site/workout-1000.jpg", position: "55% 40%" }}
      intro={
        <>
          <p>
            Vi vet att träning är bra för oss, men har du någon gång funderat på
            vad som faktiskt händer i kroppen när du börjar träna regelbundet?
            Det handlar om så mycket mer än att gå ner i vikt, få starkare
            muskler eller bättre kondition.
          </p>
          <p className="font-medium">
            Träning påverkar nästan hela kroppen, från hjärnan och hjärtat till
            musklerna, skelettet, hormonerna och vår psykiska hälsa.
          </p>
          <p>
            Att röra på sig i vardagen är viktigt. Promenader, trappor,
            hushållsarbete och annan vardagsmotion hjälper oss att hålla kroppen
            aktiv. Men när vi kompletterar vardagsrörelsen med regelbunden och
            mer utmanande träning händer ännu mer i kroppen.
          </p>
        </>
      }
      action={{ href: ROUTES.training, label: "Se träningsuppläggen" }}
      note={
        <p>
          Artikeln är allmän information och ersätter inte råd från läkare eller
          fysioterapeut. Har du en sjukdom eller skada, eller är du osäker på
          vad som passar dig, prata med vården innan du börjar träna.
          Rekommendationerna i avsnitt 9 kommer från{" "}
          <a href={WHO_SOURCE_URL}>WHO:s riktlinjer för fysisk aktivitet</a>.
        </p>
      }
    >
      <ArticleSection
        id="byggd-for-att-anvandas"
        title="Kroppen är byggd för att användas"
      >
        <p>
          Våra kroppar är fantastiska. De anpassar sig efter de krav vi ställer
          på dem. När vi tränar skickar vi signaler till kroppen att den behöver
          bli starkare, uthålligare och bättre på att hantera fysisk belastning.
          Det är därför träning ger resultat över tid.
        </p>
        <p>
          Om vi aldrig utmanar musklerna förlorar de gradvis styrka. Om vi
          däremot använder dem regelbundet och belastar dem på rätt sätt kan de
          bli både starkare och mer uthålliga.
        </p>
        <p>
          Det fina är att det aldrig är för sent att börja. Kroppen kan
          utvecklas och förbättras oavsett ålder och tidigare träningsvana.
        </p>
      </ArticleSection>

      <ArticleSection id="musklerna" number={1} title="Musklerna blir starkare">
        <p>
          När vi styrketränar utsätter vi musklerna för en belastning som de
          behöver anpassa sig till. Under träningen uppstår små förändringar i
          muskelfibrerna. Under återhämtningen reparerar och bygger kroppen upp
          muskelvävnaden. Med regelbunden träning kan musklerna växa och bli
          starkare.
        </p>
        <p>
          Starkare muskler hjälper oss med betydligt mer än att lyfta tyngre
          vikter. De hjälper oss att:
        </p>
        <ArticleList items={MUSCLE_BENEFITS} />
        <p>
          Musklerna är dessutom en viktig del av kroppens ämnesomsättning och
          hjälper oss att hantera blodsockret.
        </p>
      </ArticleSection>

      <ArticleSection
        id="hjartat"
        number={2}
        title="Hjärtat blir starkare och konditionen förbättras"
      >
        <p>
          Hjärtat är en muskel som arbetar hela tiden. När vi tränar kondition,
          till exempel genom löpning, cykling, simning eller pulshöjande
          gruppträning, får hjärtat arbeta hårdare.
        </p>
        <p>
          Med regelbunden konditionsträning kan hjärtat bli bättre på att pumpa
          ut blod. Kroppen blir också bättre på att transportera och använda
          syre. Det innebär bland annat att:
        </p>
        <ArticleList items={HEART_BENEFITS} />
        <p>
          Du behöver inte springa ett maraton för att få positiva effekter. Det
          viktiga är att regelbundet utmana konditionen utifrån din egen
          förmåga.
        </p>
      </ArticleSection>

      <ArticleSection
        id="amnesomsattningen"
        number={3}
        title="Förbränningen och ämnesomsättningen påverkas"
      >
        <p>
          Många förknippar träning med kaloriförbrukning och viktminskning, men
          träningens betydelse för kroppen är mycket större än så.
        </p>
        <p>
          När vi tränar använder musklerna energi. Regelbunden styrketräning kan
          också bidra till att bevara eller öka muskelmassan. Musklerna
          förbrukar energi även när vi vilar, men skillnaden i viloförbrukning
          är inte så stor som många tror.
        </p>
        <p>
          Träning kan dessutom förbättra kroppens insulinkänslighet. Det betyder
          att kroppen blir bättre på att använda insulin för att transportera
          glukos från blodet in i cellerna. Det är en viktig del av kroppens
          blodsockerreglering och kan bidra till att minska risken för typ
          2-diabetes.
        </p>
      </ArticleSection>

      <ArticleSection id="skelettet" number={4} title="Skelettet blir starkare">
        <p>
          Det är lätt att glömma skelettet när vi pratar om träning, men även
          det behöver belastas för att behålla sin styrka. Styrketräning, hopp
          och viktbärande aktiviteter som promenader och löpning kan stimulera
          skelettet. Det kan bidra till:
        </p>
        <ArticleList items={BONE_BENEFITS} />
        <p>
          Det är särskilt viktigt när vi blir äldre, eftersom både muskelmassa
          och bentäthet naturligt kan minska med åren.
        </p>
      </ArticleSection>

      <ArticleSection
        id="hjarnan"
        number={5}
        title="Träning påverkar hjärnan och vårt psykiska mående"
      >
        <p>
          En av träningens kanske viktigaste effekter är vad som händer i
          hjärnan. När vi rör på oss påverkas flera signalsubstanser och
          processer som har betydelse för humöret, stresshanteringen och den
          mentala hälsan. Regelbunden fysisk aktivitet kan:
        </p>
        <ArticleList items={BRAIN_BENEFITS} />
        <p>
          Träning kan också stimulera hjärnans förmåga att skapa och stärka
          nervkopplingar. Det handlar alltså inte bara om att träna kroppen. Vi
          tränar också hjärnan.
        </p>
      </ArticleSection>

      <ArticleSection
        id="immunforsvaret"
        number={6}
        title="Immunförsvaret påverkas positivt"
      >
        <p>
          Regelbunden fysisk aktivitet på en lagom nivå kan bidra till att
          immunförsvaret fungerar bättre. Träning påverkar bland annat hur
          immuncellerna cirkulerar och kroppens inflammatoriska processer.
        </p>
        <p>
          Det betyder inte att hård träning alltid är bättre. Mycket intensiv
          träning utan tillräcklig återhämtning kan i stället belasta kroppen.
          Balansen mellan träning, sömn, mat och vila är därför avgörande.
        </p>
      </ArticleSection>

      <ArticleSection
        id="promenader"
        number={7}
        title="Varför räcker inte bara promenader?"
      >
        <p>
          Promenader är fantastiska och har många hälsofördelar. De förbättrar
          cirkulationen, bidrar till konditionen, kan minska stress och hjälper
          oss att hålla oss aktiva. Men promenader utmanar inte alltid musklerna
          tillräckligt för att bygga upp styrka och muskelmassa.
        </p>
        <p>
          Därför är det värdefullt att komplettera vardagsmotionen med andra
          former av träning:
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {TRAINING_TYPES.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm"
            >
              <Icon aria-hidden className="size-7 text-secondary" />
              <h3 className="mt-2 font-heading font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed">{text}</p>
            </li>
          ))}
        </ul>
        <p>Alla dessa träningsformer kompletterar varandra.</p>
      </ArticleSection>

      <ArticleSection
        id="over-tid"
        number={8}
        title="Vad händer när vi börjar träna regelbundet?"
      >
        <p>
          Det är lätt att tro att resultaten måste synas på utsidan för att
          träningen ska göra nytta. Men mycket händer inuti kroppen långt innan
          vi ser några förändringar i spegeln. Så här kan kroppen utvecklas över
          tid:
        </p>
        <ol className="flex flex-col">
          {PROGRESS.map(({ when, changes }, index) => (
            <li key={when} className="relative flex gap-4 pb-8 last:pb-0">
              {/* Linjen mellan stegen. */}
              {index < PROGRESS.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-6 bottom-0 left-[11px] w-0.5 bg-border-strong"
                />
              )}
              <span
                aria-hidden
                className="relative mt-0.5 size-6 shrink-0 rounded-full border-4 border-secondary bg-background"
              />
              <div className="flex flex-col gap-2">
                <h3 className="font-heading text-lg font-semibold">{when}</h3>
                <ArticleList items={changes} />
              </div>
            </li>
          ))}
        </ol>
        <p>
          Utvecklingen ser olika ut för alla. Ålder, träningsbakgrund, sömn,
          kost, återhämtning och träningsupplägg spelar stor roll.
        </p>
      </ArticleSection>

      <ArticleSection
        id="hur-mycket"
        number={9}
        title="Hur mycket behöver vi träna?"
      >
        <p>
          Du behöver inte träna varje dag eller tillbringa flera timmar på
          gymmet för att få resultat. Världshälsoorganisationen WHO
          rekommenderar vuxna:
        </p>
        <dl className="grid gap-3 sm:grid-cols-3">
          {WHO_RECOMMENDATIONS.map(({ amount, text }) => (
            <div key={amount} className="rounded-xl bg-surface-2 p-4">
              <dt className="font-heading text-lg font-semibold text-primary">
                {amount}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          Börja där du befinner dig idag. Är du ovan vid träning kan kortare
          pass vara en utmärkt start. Öka sedan successivt när kroppen blir
          starkare och mer van.
        </p>
      </ArticleSection>

      <ArticleSection
        id="mat-och-aterhamtning"
        number={10}
        title="Glöm inte maten och återhämtningen"
      >
        <p>
          Träningen är bara en del av helheten. Musklerna byggs inte upp under
          själva träningspasset, utan framför allt under återhämtningen efteråt.
          Därför är det viktigt att:
        </p>
        <ArticleList items={RECOVERY} />
        <p>
          Träning utan tillräcklig återhämtning kan göra att utvecklingen
          stannar av. Mer är inte alltid bättre.
        </p>
      </ArticleSection>

      <ArticleSection
        id="trana-for-livet"
        title="Träna för livet, inte bara för utseendet"
      >
        <p>
          Det är lätt att börja träna med målet att gå ner några kilo, få en
          fastare kropp eller komma i sina gamla kläder. Men tänk om vi i
          stället såg träningen som en investering i vår framtida hälsa?
        </p>
        <p>
          Starkare muskler gör att vi kan fortsätta vara självständiga när vi
          blir äldre. Ett starkare hjärta hjälper oss att orka mer. Ett starkare
          skelett ger bättre förutsättningar att hålla oss rörliga. Och en kropp
          som får regelbunden fysisk aktivitet får bättre förutsättningar att må
          bra, både fysiskt och psykiskt.
        </p>
        <p>
          Promenader är en jättebra början, men låt dem gärna bli en del av en
          större helhet. Utmanar vi kroppen med styrka, kondition, balans och
          rörlighet ger vi den fler möjligheter att utvecklas.
        </p>
        <ArticleCallout>
          Du tränar inte bara för hur kroppen ska se ut idag. Du tränar för hur
          den ska fungera, kännas och bära dig genom livet.
        </ArticleCallout>
        <p className="font-medium">
          Det är kanske den viktigaste anledningen av alla att fortsätta röra på
          sig.
        </p>
      </ArticleSection>
    </ArticlePage>
  );
}
