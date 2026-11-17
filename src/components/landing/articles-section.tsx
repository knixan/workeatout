import { ArrowRight, BookOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/landing/section-heading";
import { ROUTES } from "@/lib/routes";

type ArticleTeaserProps = {
  /** Ämnet ovanför rubriken, som i artikeln. */
  label: string;
  title: string;
  href: string;
  /** Bilden till vänster. Den illustrerar ämnet – ingen alt-text behövs. */
  image: { src: string; position?: string };
  /** Sammanfattningen: en eller två meningar om vad artikeln säger. */
  children: React.ReactNode;
};

/** Ett liggande kort: bild till vänster, sammanfattning och länk till höger. */
function ArticleTeaser({
  label,
  title,
  href,
  image,
  children,
}: ArticleTeaserProps) {
  return (
    <li className="flex overflow-hidden rounded-2xl bg-card text-card-foreground shadow-md">
      <div className="relative min-h-48 w-2/5 shrink-0">
        <Image
          src={image.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 230px, (min-width: 768px) 20vw, 40vw"
          className="object-cover"
          style={{ objectPosition: image.position }}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3 p-5 sm:p-6">
        <p className="rounded-full bg-accent px-2.5 py-0.5 font-heading text-xs font-semibold text-secondary uppercase">
          {label}
        </p>
        <h3 className="font-heading text-lg leading-snug font-semibold sm:text-xl">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {children}
        </p>
        <Link
          href={href}
          className="mt-auto inline-flex items-center gap-2 rounded-md pt-1 font-heading text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
        >
          Läs hela artikeln
          <ArrowRight aria-hidden className="size-4" />
          <span className="sr-only">: {title}</span>
        </Link>
      </div>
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
        subtitle="Om mat, energi, vikt och vad träning gör med kroppen"
      />
      <ul className="mx-auto mt-8 grid max-w-6xl gap-6 md:grid-cols-2">
        <ArticleTeaser
          label="Kost"
          title="Vad är en kcal? Och spelar det roll vad vi äter?"
          href={ROUTES.kcalArticle}
          image={{ src: "/site/blueberry-1000.jpg" }}
        >
          Kcal är ett mått på hur mycket energi maten ger, men det berättar inte
          vad maten ger kroppen.
        </ArticleTeaser>
        <ArticleTeaser
          label="Träning"
          title="Vad händer med kroppen när vi tränar regelbundet?"
          href={ROUTES.trainingArticle}
          // Skon och händerna, inte golvet, när bilden beskärs på bredden.
          image={{ src: "/site/workout-1000.jpg", position: "55% 40%" }}
        >
          Träning handlar om mycket mer än vikt. När du tränar regelbundet blir
          kroppen starkare.
        </ArticleTeaser>
        <ArticleTeaser
          label="Vikt"
          title="Övervikt och viktnedgång: vad ska man tänka på?"
          href={ROUTES.loseWeightArticle}
          image={{
            src: "/site/overvikt-och-viktnedgang-1000.jpg",
            position: "70% 50%",
          }}
        >
          Hållbar viktnedgång handlar inte om att äta så lite som möjligt, utan
          om vanor du kan leva med länge.
        </ArticleTeaser>
        <ArticleTeaser
          label="Vikt"
          title="Hur går man upp i vikt på ett hälsosamt sätt?"
          href={ROUTES.gainWeightArticle}
          image={{ src: "/site/hur-gar-upp-halsosamt-1000.jpg" }}
        >
          Att vara underviktig är inte heller hälsosamt. Ät oftare, välj
          näringsrik mat och träna styrka.
        </ArticleTeaser>
        <ArticleTeaser
          label="Vikt"
          title="Hur behåller man vikten?"
          href={ROUTES.maintainWeightArticle}
          image={{ src: "/site/hur-man-beholler-vikten-1000.jpg" }}
        >
          Vikten avgörs av vad du gör för det mesta, inte av vad du gör ibland.
          Om balans i kosten och i livet.
        </ArticleTeaser>
        <ArticleTeaser
          label="Hälsa"
          title="Vikt och hälsa, utan vikthets"
          href={ROUTES.weightHealthArticle}
          image={{ src: "/site/vikt-och-halsa-utan-vikthets-1000.jpg" }}
        >
          Både undervikt och övervikt påverkar hälsan. Så tar du hand om kroppen
          utan att jaga en siffra på vågen.
        </ArticleTeaser>
      </ul>
    </section>
  );
}
