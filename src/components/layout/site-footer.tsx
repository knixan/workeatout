import { Mail, MapPin, Smartphone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { HideInInstalledApp } from "@/components/pwa/hide-in-installed-app";
import { ROUTES } from "@/lib/routes";

const footerLink =
  "inline-flex min-h-11 w-fit items-center gap-2 rounded-sm underline-offset-4 hover:text-nav-highlight hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-highlight";

/** Sidfot med kontaktuppgifter och länkar till appen och villkoren. */
export function SiteFooter() {
  return (
    // Under lg ligger menyn som en fast rad längst ner (64 px + safe-area).
    // Footern får plats för den, så att den mörka färgen går ända ner.
    <footer className="border-t border-nav-border bg-nav pb-[calc(4rem+env(safe-area-inset-bottom))] text-nav-foreground lg:pb-0">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-12">
        <div className="grid gap-y-5 py-5 sm:grid-cols-2 sm:gap-x-8 sm:py-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] lg:items-center">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:col-span-2 sm:gap-x-5 lg:col-span-1">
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
                sizes="(min-width: 640px) 128px, 96px"
                className="h-auto w-24 sm:w-32"
              />
            </Link>
            {/* Inte i appen: där har man den redan (#87). */}
            <HideInInstalledApp>
              <Link
                href={ROUTES.app}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-nav-cta px-4 font-heading text-sm font-semibold text-nav-cta-foreground transition-colors hover:bg-nav-cta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-highlight"
              >
                <Smartphone aria-hidden className="size-4" />
                Ladda ner appen
              </Link>
            </HideInInstalledApp>
          </div>
          <address className="text-sm not-italic">
            <p className="font-heading font-semibold">Kontakt</p>
            <a href="mailto:kontakt@workeatout.se" className={footerLink}>
              <Mail aria-hidden className="size-4 shrink-0 text-nav-muted" />
              kontakt@workeatout.se
            </a>
            <p className="flex items-center gap-2 text-nav-muted">
              <MapPin aria-hidden className="size-4 shrink-0" />
              Mjölby, Östergötland
            </p>
          </address>
          <nav aria-label="Juridisk information">
            <ul className="flex flex-wrap gap-x-5 text-sm sm:justify-end lg:flex-col lg:items-start">
              <li>
                <Link href={ROUTES.privacy} className={footerLink}>
                  Integritetspolicy
                </Link>
              </li>
              <li>
                <Link href={ROUTES.terms} className={footerLink}>
                  Villkor
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="flex flex-col items-start border-t border-nav-border py-3 text-sm text-nav-muted sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p>© {new Date().getFullYear()} Workeatout!</p>
          <p>
            Kod och design av{" "}
            <a
              href="https://kodochdesign.se"
              target="_blank"
              rel="noopener"
              className={`${footerLink} text-nav-foreground`}
            >
              Josefine Eriksson
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
