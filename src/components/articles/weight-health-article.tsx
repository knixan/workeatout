import { HeartHandshake } from "lucide-react";

import {
  ArticleCallout,
  ArticleList,
  ArticlePage,
  ArticleSection,
} from "@/components/articles/article-page";
import { ROUTES } from "@/lib/routes";

// Artikeln om hur undernäring och övervikt påverkar hälsan, och hur man
// hanterar det utan vikthets (/artiklar/vikt-och-halsa). Sammanfattningen på
// startsidan ligger i src/components/landing/articles-section.tsx. Ändras
// budskapet här, ändra där också.

/** WHO:s faktablad om övervikt och undernäring, som riskerna bygger på. */
const WHO_OBESITY_URL =
  "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight";
const WHO_MALNUTRITION_URL =
  "https://www.who.int/news-room/fact-sheets/detail/malnutrition";
/** Frisk & Fri, Riksföreningen mot ätstörningar: stödlinje, chatt och mejl. */
const FRISK_FRI_URL = "https://www.friskfri.se/";

const OVERWEIGHT_RISKS = [
  "Typ 2-diabetes",
  "Högt blodtryck",
  "Hjärt-kärlsjukdom",
  "Ont i leder, till exempel i knän och höfter",
  "Sömnapné, andningsuppehåll när man sover",
  "Vissa former av cancer",
] as const;

const UNDERNUTRITION_RISKS = [
  "Trötthet, yrsel och svårt att koncentrera sig",
  "Sämre immunförsvar",
  "Muskelsvaghet",
  "Skörare skelett och risk för benskörhet",
  "Påverkan på hormoner och mens",
  "Brist på vitaminer och mineraler, till exempel järn",
] as const;

const HEALTH_MARKERS = [
  {
    title: "Kondition",
    text: "Orkar du gå i trappor och följa med i vardagen?",
  },
  { title: "Styrka", text: "Klarar du att bära, lyfta och resa dig lätt?" },
  { title: "Sömn", text: "Vaknar du utvilad för det mesta?" },
  { title: "Energi", text: "Har du ork kvar efter jobbet eller skolan?" },
  { title: "Blodtryck och blodsocker", text: "Värden som vården kan mäta." },
  { title: "Mående", text: "Hur är din relation till mat och till kroppen?" },
] as const;

const WITHOUT_PRESSURE = [
  {
    title: "Fokusera på vanor, inte på siffror",
    text: "Sätt mål som du kan påverka, som att äta frukost varje dag, gå en promenad om dagen eller träna två gånger i veckan. Vikten följer ofta efter.",
  },
  {
    title: "Ingen mat är förbjuden",
    text: "När mat delas in i bra och dåligt följer ofta skuld och dåligt samvete. All mat kan få plats, det är helheten som räknas.",
  },
  {
    title: "Prata snällt om kroppen",
    text: "Både med dig själv och med andra. Kommentarer om andras vikt, även välmenande, kan göra mer skada än du tror.",
  },
  {
    title: "Rensa i flödet",
    text: "Sluta följa konton som får dig att må dåligt över din kropp eller din mat. Följ hellre de som pratar om hälsa, glädje och rörelse.",
  },
  {
    title: "Rör dig för att det känns bra",
    text: "Träning är inget straff för det du har ätit. Välj rörelse som ger dig energi och glädje.",
  },
  {
    title: "Ta en paus från siffrorna",
    text: "Om vågen, kaloriräkning eller matdagboken gör dig stressad är det helt okej att lägga dem åt sidan ett tag.",
  },
] as const;

const WARNING_SIGNS = [
  "Du tänker på mat, kalorier eller vikt större delen av dagen",
  "Du känner ångest eller skuld när du äter",
  "Du hoppar över måltider eller undviker att äta med andra",
  "Du tränar för att kompensera för det du har ätit, även när du är sjuk eller skadad",
  "Du hetsäter och känner att du tappar kontrollen",
  "Ditt värde som person hänger ihop med vad vågen visar",
] as const;

/** Hela artikeln om vikt och hälsa utan vikthets. */
export function WeightHealthArticle() {
  return (
    <ArticlePage
      icon={HeartHandshake}
      label="Hälsa"
      title="Undernärd eller överviktig: hur påverkar vikten hälsan, och hur hanterar man det utan vikthets?"
      image={{
        src: "/site/vikt-och-halsa-utan-vikthets-1000.jpg",
        position: "50% 30%",
      }}
      intro={
        <>
          <p>
            Både undervikt och övervikt kan påverka hälsan. Samtidigt är vikt
            ett känsligt ämne. Många har vuxit upp med dieter, kommentarer om
            kroppen och ideal som är svåra att leva upp till.
          </p>
          <p className="font-medium">
            Den här artikeln handlar om vad vikten faktiskt betyder för hälsan,
            och om hur du kan ta hand om kroppen utan att jaga en siffra på
            vågen.
          </p>
        </>
      }
      action={{ href: ROUTES.recipes, label: "Utforska recepten" }}
      note={
        <p>
          Artikeln är allmän information och ersätter inte råd från läkare,
          dietist eller psykolog. Riskerna bygger på WHO:s faktablad om{" "}
          <a href={WHO_OBESITY_URL}>övervikt och fetma</a> och om{" "}
          <a href={WHO_MALNUTRITION_URL}>undernäring</a>. Behöver du stöd kring
          mat och ätstörningar kan du kontakta{" "}
          <a href={FRISK_FRI_URL}>Frisk & Fri</a>.
        </p>
      }
    >
      <ArticleSection
        id="vikt-ar-inte-allt"
        title="Vikten säger något, men inte allt"
      >
        <p>
          Vikten och BMI kan ge en fingervisning om hälsan, men de berättar inte
          hela historien. Två personer med samma vikt kan ha helt olika hälsa,
          beroende på muskler, kondition, matvanor, sömn och gener.
        </p>
        <p>
          Därför är det bra att känna till riskerna med både låg och hög vikt,
          men också att komma ihåg att hälsa är mycket mer än en siffra.
        </p>
      </ArticleSection>

      <ArticleSection
        id="overvikt"
        number={1}
        title="Hur påverkar övervikt hälsan?"
      >
        <p>
          Övervikt och fetma, särskilt när fettet sitter runt magen, kan öka
          risken för:
        </p>
        <ArticleList items={OVERWEIGHT_RISKS} />
        <p>
          Det fina är att det inte krävs stora förändringar för att göra
          skillnad. Redan en liten viktnedgång, eller mer rörelse utan att
          vikten ändras, kan förbättra blodtryck, blodsocker och kondition.
        </p>
      </ArticleSection>

      <ArticleSection
        id="undernaring"
        number={2}
        title="Hur påverkar undervikt och undernäring hälsan?"
      >
        <p>
          Undernäring betyder att kroppen inte får tillräckligt med energi eller
          näring. Det kan hända även den som har normal vikt, till exempel om
          man äter ensidigt eller tränar mycket utan att äta tillräckligt. Det
          kan leda till:
        </p>
        <ArticleList items={UNDERNUTRITION_RISKS} />
        <p>
          Kroppen är bra på att spara när det är ont om energi. Men det sker på
          bekostnad av sådant som behövs för att må bra och orka.
        </p>
      </ArticleSection>

      <ArticleSection
        id="halsa-utan-vag"
        number={3}
        title="Mät hälsan på andra sätt"
      >
        <p>
          I stället för att bara titta på vågen kan du fråga dig själv hur
          kroppen fungerar och mår:
        </p>
        <dl className="grid gap-3 sm:grid-cols-2">
          {HEALTH_MARKERS.map(({ title, text }) => (
            <div key={title} className="rounded-xl bg-surface-2 p-4">
              <dt className="font-heading font-semibold text-primary">
                {title}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
      </ArticleSection>

      <ArticleSection
        id="utan-vikthets"
        number={4}
        title="Så tar du hand om kroppen utan vikthets"
      >
        <p>
          Vikthets kan göra det svårare att må bra. Skam och press leder sällan
          till hållbara vanor, men ofta till dieter som inte håller, dåligt
          samvete och en ansträngd relation till mat. Det här kan hjälpa:
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {WITHOUT_PRESSURE.map(({ title, text }) => (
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
        id="varningssignaler"
        number={5}
        title="När tankarna på mat och vikt tar över"
      >
        <p>
          Ibland blir fokus på mat, vikt och träning så stort att det börjar
          påverka livet. Var uppmärksam om du känner igen dig i något av det
          här:
        </p>
        <ArticleList items={WARNING_SIGNS} />
        <p>
          Då är det viktigt att prata med någon. Vänd dig till vårdcentralen,
          elevhälsan eller företagshälsovården, eller kontakta Frisk & Fri,
          Riksföreningen mot ätstörningar. Du behöver ingen diagnos för att få
          stöd, och det är aldrig för tidigt att höra av sig.
        </p>
      </ArticleSection>

      <ArticleSection id="sammanfattning" title="Det viktigaste att komma ihåg">
        <ArticleCallout>
          Ta hand om kroppen för att du vill må bra, inte för att du skäms över
          den.
        </ArticleCallout>
        <p>
          Ät varierat och tillräckligt, rör på dig på ett sätt du tycker om, sov
          ordentligt och var snäll mot dig själv. Hälsa ser olika ut för olika
          kroppar, och den mäts inte bara i kilo.
        </p>
      </ArticleSection>
    </ArticlePage>
  );
}
