import { KeyRound } from "lucide-react";
import Link from "next/link";

import { FoodPhotoConsentForm } from "@/components/food-log/food-photo-consent-form";
import { FoodPhotoForm } from "@/components/food-log/food-photo-form";
import { ROUTES } from "@/lib/routes";
import type { DiaryMeal } from "@/lib/schemas/food-log";

type FoodPhotoProps = {
  date: string;
  today: string;
  meal: DiaryMeal;
  hasConsent: boolean;
  hasKey: boolean;
};

/**
 * Foto i matdagboken (#61), i tre lägen: samtycke först, sedan den egna
 * nyckeln, sedan själva formuläret. Servern kontrollerar samma sak igen.
 */
export function FoodPhoto({
  date,
  today,
  meal,
  hasConsent,
  hasKey,
}: FoodPhotoProps) {
  if (!hasConsent) {
    return (
      <section className="flex flex-col gap-4 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5">
        <h2 className="font-heading text-lg font-semibold">Fota maten</h2>
        <p className="text-sm text-muted-foreground">
          Skriv vad du äter och ta en bild, så uppskattar AI ungefär hur mycket
          kcal det är. Du ser förslaget och ändrar det innan något loggas.
        </p>
        <FoodPhotoConsentForm />
      </section>
    );
  }

  if (!hasKey) {
    return (
      <section className="flex flex-col gap-3 rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5">
        <h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
          <KeyRound aria-hidden className="size-5" />
          Lägg till din Gemini-nyckel
        </h2>
        <p className="text-sm text-muted-foreground">
          Foto använder Googles Gemini med din egen API-nyckel. Den skapar du
          gratis i Google AI Studio och sparar på Mitt konto.
        </p>
        <Link
          href={ROUTES.account}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Till Mitt konto
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5">
      <FoodPhotoForm date={date} today={today} meal={meal} />
    </section>
  );
}
