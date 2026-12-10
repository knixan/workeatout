import { NotebookPen } from "lucide-react";
import Link from "next/link";

import { DiaryConsentForm } from "@/components/food-log/diary-consent-form";
import { ROUTES } from "@/lib/routes";

type DiaryConsentProps = {
  /** Har användaren samtyckt till en äldre text? Då står det att texten ändrats. */
  renewal: boolean;
};

/** /dagbok innan samtycket: vad matdagboken är och rutan att kryssa i. */
export function DiaryConsent({ renewal }: DiaryConsentProps) {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
        <NotebookPen aria-hidden className="size-9 shrink-0 text-primary" />
        Matdagbok
      </h1>

      <section className="flex flex-col gap-3 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5">
        {renewal ? (
          <p>
            Vi har ändrat texten om hur matdagboken sparar dina uppgifter. Läs
            den och kryssa i rutan igen för att fortsätta logga. Det du redan
            har loggat ligger kvar.
          </p>
        ) : (
          <>
            <p>
              Logga det du äter och se ungefär hur mycket kcal, protein,
              kolhydrater och fett det blev. Du kan bocka av måltider från din
              veckomeny, söka bland livsmedel, skanna streckkoden på en vara
              eller skriva in något själv.
            </p>
            <p className="text-sm text-muted-foreground">
              Alla värden är uppskattningar. Matdagboken ger inga kostråd och
              föreslår inga mål.
            </p>
          </>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-semibold">Ditt samtycke</h2>
        <p className="text-sm text-muted-foreground">
          Vad du äter räknas som hälsouppgifter, och därför frågar vi först. Läs
          mer i{" "}
          <Link
            href={`${ROUTES.privacy}#halsodata`}
            className="font-medium text-foreground underline underline-offset-4"
          >
            integritetspolicyn
          </Link>
          .
        </p>
        <DiaryConsentForm />
      </section>
    </main>
  );
}
