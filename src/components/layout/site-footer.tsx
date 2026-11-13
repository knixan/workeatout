import Image from "next/image";
import Link from "next/link";

import { ROUTES } from "@/lib/routes";

/** Footern, mörkgrön som navbaren. Länkarna till villkoren krävs av GDPR (#36). */
export function SiteFooter() {
  return (
    // Under lg ligger menyn som en fast rad längst ner (64 px + safe-area).
    // Footern får plats för den, så att den mörka färgen går ända ner.
    <footer className="bg-nav pb-[calc(4rem+env(safe-area-inset-bottom))] text-nav-foreground lg:pb-0">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-12">
        <Link
          href={ROUTES.home}
          aria-label="Workeatout! startsida"
          className="inline-block w-fit rounded-md focus-visible:ring-2 focus-visible:ring-nav-highlight focus-visible:outline-none"
        >
          <Image
            src="/workeatout-footer-loggo.png"
            alt="Workeatout!"
            width={1086}
            height={824}
            sizes="160px"
            className="h-auto w-40"
          />
        </Link>
        <address className="flex flex-col gap-1 text-sm not-italic">
          <p className="font-heading font-semibold">Kontakt</p>
          <a
            href="mailto:kontakt@workeatout.se"
            className="inline-flex min-h-11 w-fit items-center underline-offset-4 hover:underline sm:min-h-0"
          >
            kontakt@workeatout.se
          </a>
          <p className="text-nav-muted">Mjölby, Östergötland</p>
        </address>
        <div className="flex flex-col gap-3 text-sm sm:items-end">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link
                href={ROUTES.privacy}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
              >
                Integritetspolicy
              </Link>
            </li>
            <li>
              <Link
                href={ROUTES.terms}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
              >
                Villkor
              </Link>
            </li>
          </ul>
          <p className="text-nav-muted">
            © {new Date().getFullYear()} Workeatout!
          </p>
          <p className="text-nav-muted">
            Kod och design av{" "}
            <a
              href="https://kodochdesign.se"
              target="_blank"
              rel="noopener"
              className="text-nav-foreground underline-offset-4 hover:underline"
            >
              Josefine Eriksson
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
