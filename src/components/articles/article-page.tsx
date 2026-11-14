import { ArrowLeft, ArrowRight, Check, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ROUTES } from "@/lib/routes";

// Delar som alla artiklar (/artiklar/…) använder: sidan, avsnitten, listorna
// och den markerade kärnmeningen. Smal spalt, lätt att läsa i mobilen.

type ArticlePageProps = {
  icon: LucideIcon;
  /** Ämnet ovanför rubriken, t.ex. "Kost" eller "Träning". */
  label: string;
  title: string;
  /** Bilden under rubriken, samma som på startsidan. Den illustrerar ämnet, ingen alt-text behövs. */
  image: { src: string; position?: string };
  /** Ingressen under rubriken. */
  intro: React.ReactNode;
  /** Knappen sist i artikeln, t.ex. till recepten. */
  action: { href: string; label: string };
  /** Reservationen sist: ungefärliga siffror, inte medicinska råd. */
  note: React.ReactNode;
  children: React.ReactNode;
};

export function ArticlePage({
  icon: Icon,
  label,
  title,
  image,
  intro,
  action,
  note,
  children,
}: ArticlePageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:py-12">
      <Link
        href={ROUTES.home}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Till startsidan
      </Link>

      <article className="mt-4">
        <header>
          <p className="flex items-center gap-2 font-heading text-sm font-semibold text-secondary uppercase">
            <Icon aria-hidden className="size-5" />
            {label}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-primary md:text-4xl">
            {title}
          </h1>
          <div className="relative mt-6 aspect-16/9 overflow-hidden rounded-2xl shadow-md">
            <Image
              src={image.src}
              alt=""
              fill
              priority
              sizes="(min-width: 672px) 640px, 100vw"
              className="object-cover"
              style={{ objectPosition: image.position }}
            />
          </div>
          <div className="mt-6 flex flex-col gap-4 text-lg leading-relaxed">
            {intro}
          </div>
        </header>

        <div className="mt-12 flex flex-col gap-12">{children}</div>

        <footer className="mt-12 flex flex-col gap-6 border-t border-border pt-6">
          <Link
            href={action.href}
            className="inline-flex h-12 w-fit items-center gap-2 rounded-lg bg-primary px-6 font-heading text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            {action.label}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          <div className="text-sm text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4">
            {note}
          </div>
        </footer>
      </article>
    </main>
  );
}

type ArticleSectionProps = {
  /** Ankare, t.ex. "byt-kanelbullen" → /artiklar/vad-ar-en-kcal#byt-kanelbullen. */
  id: string;
  title: string;
  /** Visas som en siffra före rubriken, för artiklar med numrerade avsnitt. */
  number?: number;
  children: React.ReactNode;
};

export function ArticleSection({
  id,
  title,
  number,
  children,
}: ArticleSectionProps) {
  const headingId = `${id}-rubrik`;
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-24">
      <h2
        id={headingId}
        className="flex items-start gap-3 font-heading text-2xl font-semibold tracking-tight text-primary"
      >
        {number !== undefined && (
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-base text-secondary-foreground">
            {number}
            <span className="sr-only">.</span>
          </span>
        )}
        <span>{title}</span>
      </h2>
      <div className="mt-4 flex flex-col gap-4 leading-relaxed">{children}</div>
    </section>
  );
}

/** En lista med bockar, t.ex. "Starkare muskler hjälper oss att …". */
export function ArticleList({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check aria-hidden className="mt-1 size-5 shrink-0 text-secondary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Artikelns kärnmening, markerad med temats rosa accent. */
export function ArticleCallout({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border-l-4 border-highlight bg-surface-2 px-5 py-4 font-heading text-lg font-semibold">
      {children}
    </p>
  );
}
