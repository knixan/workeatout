import Link from "next/link";

import { formatLegalDate } from "@/lib/schemas/legal";

type LegalPageProps = {
  title: string;
  /** ÅÅÅÅ-MM-DD, från src/lib/schemas/legal.ts. */
  updatedAt: string;
  intro: React.ReactNode;
  /** Länken till den andra texten (villkor ↔ integritetspolicy). */
  related: { href: string; label: string };
  children: React.ReactNode;
};

/** /integritet och /villkor: rubrik, datum, ingress och avsnitt. Smal spalt – lätt att läsa i mobilen. */
export function LegalPage({
  title,
  updatedAt,
  intro,
  related,
  children,
}: LegalPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-primary">
        {title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Senast uppdaterad{" "}
        <time dateTime={updatedAt}>{formatLegalDate(updatedAt)}</time>
      </p>
      <div className="mt-6 text-lg leading-relaxed">{intro}</div>

      <div className="mt-10 flex flex-col gap-10">{children}</div>

      <p className="mt-12 border-t border-border pt-6 text-sm text-muted-foreground">
        Läs också{" "}
        <Link
          href={related.href}
          className="font-medium text-primary underline underline-offset-4"
        >
          {related.label}
        </Link>
        .
      </p>
    </main>
  );
}

type LegalSectionProps = {
  /** Ankare, t.ex. "lagring" → /integritet#lagring. */
  id: string;
  title: string;
  children: React.ReactNode;
};

/**
 * Ett avsnitt. Länkar, listor och fetstil i innehållet får sin stil här, så
 * att texterna kan skrivas som vanlig HTML.
 */
export function LegalSection({ id, title, children }: LegalSectionProps) {
  const headingId = `${id}-rubrik`;
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-24">
      <h2
        id={headingId}
        className="font-heading text-xl font-semibold tracking-tight"
      >
        {title}
      </h2>
      <div className="mt-3 flex flex-col gap-3 leading-relaxed [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-semibold [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

type FactCardProps = {
  title: string;
  /** Rader som "Varför" → text. */
  facts: readonly { label: string; value: React.ReactNode }[];
  children?: React.ReactNode;
};

/** Ett kort med en uppgift och dess fakta (vad, varför, hur länge). Fungerar i mobilen, till skillnad från en tabell. */
export function FactCard({ title, facts, children }: FactCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-5">
      <h3 className="font-heading font-semibold">{title}</h3>
      {children && (
        <div className="mt-1 text-sm text-muted-foreground">{children}</div>
      )}
      <dl className="mt-3 flex flex-col gap-2 text-sm">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col sm:flex-row sm:gap-3">
            <dt className="shrink-0 font-medium sm:w-32">{fact.label}</dt>
            <dd className="text-muted-foreground">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
