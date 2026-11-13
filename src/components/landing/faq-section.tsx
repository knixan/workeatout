import { ChevronDown, CircleHelp } from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/landing/section-heading";
import { ROUTES } from "@/lib/routes";
import { DATA_CONTROLLER } from "@/lib/schemas/legal";

const linkClass =
  "font-semibold text-primary underline underline-offset-4 hover:text-primary-hover";

type Question = {
  question: string;
  answer: React.ReactNode;
};

// Håll svaren i linje med villkoren och integritetspolicyn (src/components/legal/).
const QUESTIONS: Question[] = [
  {
    question: "Vad kostar det?",
    answer: (
      <p>
        Just nu är Workeatout gratis. Längre fram blir det en månadsavgift. Du
        får besked i god tid innan och väljer själv om du vill fortsätta. Vi tar
        aldrig betalt utan att du aktivt har valt det.
      </p>
    ),
  },
  {
    question: "Behöver jag ett konto?",
    answer: (
      <p>
        Nej, recepten och träningsprogrammen kan alla läsa. Med ett konto kan du
        också välja portionsstorlek, lägga recept i din veckomeny och få en
        färdig inköpslista.{" "}
        <Link href={ROUTES.signUp} className={linkClass}>
          Bli medlem
        </Link>
      </p>
    ),
  },
  {
    question: "Hur fungerar veckomenyn och inköpslistan?",
    answer: (
      <p>
        Du väljer hur många dagar du handlar för (1 till 7) och lägger in recept
        på de måltider du vill. Måltider du hoppar över lämnar du tomma.
        Inköpslistan räknas fram från menyn: varje ingrediens blir en rad,
        sorterad efter kategori, och du bockar av det du plockat eller redan har
        hemma.
      </p>
    ),
  },
  {
    question: "Vad betyder portionsstorlekarna?",
    answer: (
      <p>
        Som medlem väljer du storleken Smal, Medium, Large eller XL. Mängderna
        och kcal räknas då om i recepten, i veckomenyn och i inköpslistan. Du
        kan byta storlek när du vill under Mitt konto.
      </p>
    ),
  },
  {
    question: "Hur exakta är kcal och näringsvärden?",
    answer: (
      <p>
        De är ungefärliga. De beror på vilka varor du köper och hur du lagar
        maten. Recepten och träningsprogrammen är allmän inspiration, inte
        medicinska råd eller kostråd för just dig.
      </p>
    ),
  },
  {
    question: "Vad händer med mina uppgifter?",
    answer: (
      <p>
        Din meny och dina val syns bara för dig. Du kan ladda ner dina uppgifter
        och radera kontot när du vill under Mitt konto, och då raderas allt. Läs
        mer i{" "}
        <Link href={ROUTES.privacy} className={linkClass}>
          integritetspolicyn
        </Link>
        .
      </p>
    ),
  },
];

/** "Vanliga frågor" längst ner på startsidan. Inbyggda details, ingen JavaScript. */
export function FaqSection() {
  return (
    <section
      id="vanliga-fragor"
      aria-labelledby="vanliga-fragor-rubrik"
      className="scroll-mt-20 px-4 pt-4 pb-16 sm:px-6 lg:scroll-mt-24"
    >
      <SectionHeading
        id="vanliga-fragor-rubrik"
        icon={CircleHelp}
        title="Vanliga frågor"
      />
      {/* Två egna kolumner (inte ett grid), så att en utfälld fråga bara
          skjuter ner frågorna under sig och inte lämnar hål i den andra. */}
      <div className="mx-auto mt-8 grid max-w-6xl items-start gap-x-10 gap-y-3 md:grid-cols-2">
        {COLUMNS.map((column, index) => (
          <div key={index} className="flex flex-col gap-3">
            {column.map((item) => (
              <FaqItem key={item.question} {...item} />
            ))}
          </div>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Hittar du inte svaret? Mejla{" "}
        <a href={`mailto:${DATA_CONTROLLER.email}`} className={linkClass}>
          {DATA_CONTROLLER.email}
        </a>
      </p>
    </section>
  );
}

// I mobilen hamnar kolumnerna under varandra, så ordningen blir densamma som i listan.
const half = Math.ceil(QUESTIONS.length / 2);
const COLUMNS = [QUESTIONS.slice(0, half), QUESTIONS.slice(half)];

/** En fråga som fälls ut med inbyggda details. */
function FaqItem({ question, answer }: Question) {
  return (
    <details className="group rounded-lg border border-border bg-card text-card-foreground">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-5 py-3.5 text-[0.95rem] font-medium transition-colors group-open:rounded-b-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        {question}
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 group-open:text-secondary"
        />
      </summary>
      <div className="px-5 pt-1 pb-5 text-sm leading-relaxed text-muted-foreground">
        {answer}
      </div>
    </details>
  );
}
