import {
  ArrowRight,
  BookOpen,
  Dumbbell,
  Flame,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/landing/section-heading";
import { ROUTES } from "@/lib/routes";

type ArticleTeaserProps = {
  icon: LucideIcon;
  /** Ämnet ovanför rubriken, som i artikeln. */
  label: string;
  title: string;
  href: string;
  /** Sammanfattningen: ett par meningar om vad artikeln säger. */
  children: React.ReactNode;
};

/** Ett kort med en sammanfattning av en artikel och en länk till hela. */
function ArticleTeaser({
  icon: Icon,
  label,
  title,
  href,
  children,
}: ArticleTeaserProps) {
  return (
    <li className="flex flex-col rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-md sm:p-8">
      <p className="flex items-center gap-2 font-heading text-sm font-semibold text-secondary uppercase">
        <Icon aria-hidden className="size-5" />
        {label}
      </p>
      <h3 className="mt-2 font-heading text-2xl font-semibold text-primary">
        {title}
      </h3>
      <div className="mt-4 flex flex-1 flex-col gap-3 leading-relaxed">
        {children}
      </div>
      <Link
        href={href}
        className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-lg bg-primary px-6 font-heading text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
      >
        Läs hela artikeln
        <ArrowRight aria-hidden className="size-4" />
        <span className="sr-only">: {title}</span>
      </Link>
    </li>
  );
}

/**
 * Före Vanliga frågor på startsidan: sammanfattningar av artiklarna, med länk till
 * hela. Ändras budskapet i en artikel (src/components/articles/), ändra här också.
 */
export function ArticlesSection() {
  return (
    <section
      id="artiklar"
      aria-labelledby="artiklar-rubrik"
      className="scroll-mt-20 px-4 pt-4 pb-16 sm:px-6 lg:scroll-mt-24"
    >
      <SectionHeading
        id="artiklar-rubrik"
        icon={BookOpen}
        title="Artiklar"
        subtitle="Om mat, energi och vad träning gör med kroppen"
      />
      <ul className="mx-auto mt-8 grid max-w-5xl gap-6 md:grid-cols-2">
        <ArticleTeaser
          icon={Flame}
          label="Kost"
          title="Vad är en kcal? Och spelar det roll vad vi äter?"
          href={ROUTES.kcalArticle}
        >
          <p>
            Kcal är ett mått på hur mycket energi maten ger, men det berättar
            inte vad maten ger kroppen. En kanelbulle och en skål yoghurt med
            blåbär kan ge ungefär lika många kcal. Yoghurten ger däremot mer
            protein, fibrer, vitaminer och mineraler, och håller dig ofta mätt
            längre.
          </p>
          <p className="text-muted-foreground">
            Det handlar inte om förbud, utan om att äta smartare.
          </p>
        </ArticleTeaser>
        <ArticleTeaser
          icon={Dumbbell}
          label="Träning"
          title="Vad händer med kroppen när vi tränar regelbundet?"
          href={ROUTES.trainingArticle}
        >
          <p>
            Träning handlar om mycket mer än vikt. När du tränar regelbundet
            anpassar sig kroppen: musklerna, hjärtat och skelettet blir
            starkare, blodsockret regleras bättre och hjärnan mår bra av det.
            Och det är aldrig för sent att börja.
          </p>
          <p className="text-muted-foreground">
            Promenader är en bra början. Styrka, kondition, balans och rörlighet
            ger kroppen ännu mer.
          </p>
        </ArticleTeaser>
      </ul>
    </section>
  );
}
