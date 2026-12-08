import {
  Camera,
  ChevronLeft,
  PencilLine,
  ScanBarcode,
  Search,
} from "lucide-react";
import Link from "next/link";

import { BarcodeScanner } from "@/components/food-log/barcode-scanner";
import { CustomFoodForm } from "@/components/food-log/custom-food-form";
import { FoodPhoto } from "@/components/food-log/food-photo";
import { FoodSearchBox } from "@/components/food-log/food-search-box";
import { LogFoodButton } from "@/components/food-log/log-food-button";
import { diaryAddPath, diaryPath, type DiaryAddMethod } from "@/lib/routes";
import { diaryDateLabel } from "@/lib/rules/diary-date";
import { LIVSMEDELSVERKET_ATTRIBUTION } from "@/lib/rules/livsmedelsverket";
import { DIARY_MEAL_LABELS, type DiaryMeal } from "@/lib/schemas/food-log";
import type { RecentFood } from "@/lib/services/food-log";
import type { FoodSearchResult } from "@/lib/services/foods";
import { cn } from "@/lib/utils";

type DiaryAddOverviewProps = {
  date: string;
  today: string;
  meal: DiaryMeal;
  method: DiaryAddMethod;
  /** Sökningen, eller "" (då visas de senast loggade). */
  query: string;
  results: FoodSearchResult[];
  recent: RecentFood[];
  /** Foto (#61): samtycke och om en egen Gemini-nyckel är sparad. */
  photo: { hasConsent: boolean; hasKey: boolean };
};

const METHODS: {
  method: DiaryAddMethod;
  label: string;
  icon: typeof Search;
}[] = [
  { method: "sok", label: "Sök", icon: Search },
  { method: "streckkod", label: "Streckkod", icon: ScanBarcode },
  { method: "foto", label: "Foto", icon: Camera },
  { method: "egen", label: "Skriv in", icon: PencilLine },
];

/**
 * /dagbok/lagg-till: fyra sätt att logga – söka bland Livsmedelsverkets
 * livsmedel, skanna en streckkod, fota maten (AI) eller skriva in något själv. Sätten är
 * länkar (`?satt=`), så att bakåtknappen fungerar som man väntar sig.
 */
export function DiaryAddOverview({
  date,
  today,
  meal,
  method,
  query,
  results,
  recent,
  photo,
}: DiaryAddOverviewProps) {
  const dayText = diaryDateLabel(date, today);
  const foods = query ? results : recent;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
      <div className="flex flex-col gap-2">
        <Link
          href={diaryPath(date, today)}
          className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ChevronLeft aria-hidden className="size-4" />
          Tillbaka till dagboken
        </Link>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Lägg till
        </h1>
        <p className="text-muted-foreground first-letter:uppercase">
          {DIARY_MEAL_LABELS[meal]}, {dayText.toLowerCase()}. Du kan byta måltid
          och dag innan du loggar.
        </p>
      </div>

      <nav aria-label="Sätt att logga">
        <ul className="grid grid-cols-4 gap-2">
          {METHODS.map(({ method: item, label, icon: Icon }) => {
            const active = item === method;
            return (
              <li key={item}>
                <Link
                  href={diaryAddPath({ date, meal, method: item })}
                  aria-current={active ? "page" : undefined}
                  replace
                  scroll={false}
                  className={cn(
                    "flex h-14 flex-col items-center justify-center gap-0.5 rounded-lg border text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:text-sm",
                    active
                      ? "border-secondary bg-card"
                      : "border-border-strong hover:border-secondary",
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {method === "sok" && (
        <section className="flex flex-col gap-4">
          <FoodSearchBox query={query} date={date} meal={meal} />
          <h2
            className="text-sm font-medium text-muted-foreground"
            aria-live="polite"
          >
            {query
              ? results.length > 0
                ? `${results.length} träffar på "${query}"`
                : `Inga livsmedel matchar "${query}". Prova ett annat ord, eller skriv in det själv.`
              : recent.length > 0
                ? "Senast loggade"
                : "Sök på det du har ätit, t.ex. banan, mjölk eller knäckebröd."}
          </h2>
          {foods.length > 0 && (
            <ul className="divide-y divide-divider rounded-2xl bg-card px-4 text-card-foreground shadow-md">
              {foods.map((food) => (
                <LogFoodButton
                  key={food.id}
                  food={food}
                  date={date}
                  today={today}
                  meal={meal}
                />
              ))}
            </ul>
          )}
          <p className="text-xs text-muted-foreground">
            <a
              href={LIVSMEDELSVERKET_ATTRIBUTION.href}
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground"
            >
              {LIVSMEDELSVERKET_ATTRIBUTION.text}
            </a>{" "}
            Värdena gäller per 100 g och är ungefärliga.
          </p>
        </section>
      )}

      {method === "streckkod" && (
        <section className="flex flex-col gap-4">
          <BarcodeScanner date={date} today={today} meal={meal} />
          <p className="text-xs text-muted-foreground">
            Varorna kommer från{" "}
            <a
              href="https://world.openfoodfacts.org"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Open Food Facts
            </a>
            , en öppen databas (ODbL) som vem som helst kan bidra till. Vi
            skickar bara streckkoden dit – ingenting om dig.
          </p>
        </section>
      )}

      {method === "foto" && (
        <FoodPhoto
          date={date}
          today={today}
          meal={meal}
          hasConsent={photo.hasConsent}
          hasKey={photo.hasKey}
        />
      )}

      {method === "egen" && (
        <section className="rounded-2xl bg-card p-4 text-card-foreground shadow-md sm:p-5">
          <CustomFoodForm date={date} today={today} meal={meal} />
        </section>
      )}
    </main>
  );
}
