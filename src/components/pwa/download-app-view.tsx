import { Download, Share, Smartphone, SquarePlus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Sajtens adress som den skrivs i Safari (www, som SITE_URL). */
const SITE_HOST = "www.workeatout.se";

/**
 * Sidan Ladda ner appen (#87): Android-appen som APK-fil (tills den finns i
 * Google Play) och hur man lägger Workeatout på hemskärmen i iPhone.
 */
export function DownloadAppView() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-8">
      <div className="flex items-center gap-3">
        <Smartphone aria-hidden className="size-8 text-secondary" />
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Ladda ner appen
        </h1>
      </div>
      <p className="text-muted-foreground">
        Workeatout fungerar som en app i telefonen: med egen ikon, i helskärm
        och utan webbläsarens adressfält.
      </p>

      <section
        aria-labelledby="android"
        className="rounded-xl border border-secondary bg-card p-5 text-card-foreground shadow-sm sm:p-6"
      >
        <h2
          id="android"
          className="font-heading text-lg font-semibold tracking-tight"
        >
          Android
        </h2>
        {/* En vanlig länk: filen ska laddas ner, inte förhämtas av next/link. */}
        <a
          href={ROUTES.androidApk}
          download
          className={cn(
            buttonVariants(),
            "mt-4 h-11 w-full text-sm font-semibold hover:bg-primary-hover",
          )}
        >
          <Download aria-hidden />
          Ladda ner för Android
        </a>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          APK-fil, ca 2,6 MB
        </p>
        <div className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">OBS:</strong> Android kan varna
            med &rdquo;Installera okänd app?&rdquo; eller att telefonen är mer
            utsatt för appar från okända källor. Det är normalt för appar som
            inte laddas ner från Google Play. Du kan behöva tillåta installation
            från okända källor i inställningarna.
          </p>
          <p>
            Appen kommer snart till Google Play. När den finns där: avinstallera
            den här versionen först och installera sedan appen från Google Play.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="iphone"
        className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6"
      >
        <h2
          id="iphone"
          className="font-heading text-lg font-semibold tracking-tight"
        >
          iPhone och iPad
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Appen finns inte i App Store, men du lägger den på hemskärmen så här:
        </p>
        <ol className="mt-4 flex flex-col gap-3 text-sm">
          <li className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-3 font-semibold">
              1
            </span>
            <span>
              Öppna <strong>{SITE_HOST}</strong> i Safari.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-3 font-semibold">
              2
            </span>
            <span>
              Tryck på <strong>Dela</strong>{" "}
              <Share aria-hidden className="inline size-4 align-text-bottom" />{" "}
              (rutan med pilen uppåt) längst ner i Safari.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-3 font-semibold">
              3
            </span>
            <span>
              Välj <strong>Lägg till på hemskärmen</strong>{" "}
              <SquarePlus
                aria-hidden
                className="inline size-4 align-text-bottom"
              />
              .
            </span>
          </li>
        </ol>
        <p className="mt-4 text-sm text-muted-foreground">
          Då öppnas Workeatout som en app, utan nedladdning. Appen på hemskärmen
          har en egen inloggning, så du loggar in en gång till där.
        </p>
      </section>
    </main>
  );
}
