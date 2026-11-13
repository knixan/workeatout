import { CalendarDays, Dumbbell, Repeat, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** "Så funkar det": stegen i den ordning medlemmen går igenom dem, varje vecka. */
const steps = [
  { icon: CalendarDays, label: "Välj recept till menyn" },
  { icon: ShoppingCart, label: "Få en färdig inköpslista" },
  { icon: Dumbbell, label: "Laga, ät och träna" },
  { icon: Repeat, label: "Upprepa" },
];

type HeroProps = {
  /** Inloggad: "Kom igång idag!" leder till veckan i stället för registreringen. */
  signedIn: boolean;
};

/**
 * Överst på startsidan, som i v1. Mörk i båda lägena (nav-färgerna), eftersom
 * bilden är mörk. På stor skärm ligger texten ovanpå bilden, i mobilen ovanför.
 */
export function Hero({ signedIn }: HeroProps) {
  return (
    <section className="relative flex flex-col overflow-hidden bg-nav text-nav-foreground xl:block xl:aspect-1920/1067">
      <div className="relative z-10 w-full px-4 pt-10 pb-10 sm:px-6 lg:px-12 lg:pt-16 2xl:px-24 2xl:pt-28">
        <div className="xl:max-w-120 2xl:max-w-[36vw]">
          <h1 className="font-heading text-4xl leading-tight font-semibold md:text-5xl 2xl:text-6xl">
            ÄT BRA.
            <br />
            TRÄNA SMART.
            <br />
            <span className="text-highlight">LEV BÄTTRE!</span>
          </h1>

          <p className="mt-6 max-w-md leading-relaxed 2xl:text-lg">
            Workeatout! är din guide till en hälsosam livsstil med näringsrika
            recept och effektiva träningsprogram – för alla nivåer.
          </p>

          <div className="mt-8 flex flex-wrap gap-4 font-heading text-sm font-semibold">
            <Link
              href={signedIn ? ROUTES.week : ROUTES.signUp}
              className="inline-flex h-12 items-center rounded-lg bg-highlight px-6 text-highlight-foreground transition-colors hover:bg-highlight-hover focus-visible:ring-2 focus-visible:ring-nav-foreground focus-visible:outline-none"
            >
              Kom igång idag!
            </Link>
            <Link
              href={ROUTES.recipes}
              className="inline-flex h-12 items-center rounded-lg border border-nav-secondary px-6 transition-colors hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-nav-highlight focus-visible:outline-none"
            >
              Utforska recept
            </Link>
          </div>

          {/* Vänsterställt: på stor skärm börjar första cirkeln i linje med
              knapparna ovanför. På smal skärm är kanten för nära, eftersom
              texten under cirkeln är bredare än den. Därför extra padding. */}
          <ol
            aria-label="Så funkar det"
            className="mt-16 flex max-w-xl px-4 sm:px-3 lg:px-0"
          >
            {steps.map(({ icon: Icon, label }, index) => {
              const last = index === steps.length - 1;
              return (
                <li
                  key={label}
                  className={cn("flex items-start", !last && "flex-1")}
                >
                  {/* Lika bred som cirkeln, så att cirklarna ligger i linje med
                      knappen. Texten är bredare och centreras under cirkeln. */}
                  <div className="flex w-12 shrink-0 flex-col items-center gap-2 2xl:w-14">
                    <span className="flex size-12 items-center justify-center rounded-full border-2 border-nav-secondary bg-nav-hover 2xl:size-14">
                      <Icon aria-hidden className="size-6 text-nav-secondary" />
                    </span>
                    <span className="w-20 text-center text-xs leading-snug sm:w-24 2xl:w-28 2xl:text-sm">
                      {label}
                    </span>
                  </div>
                  {/* Rosa streck till nästa steg, i höjd med cirklarnas mitt. */}
                  {!last && (
                    <div
                      aria-hidden
                      className="flex h-12 flex-1 items-center px-2 2xl:h-14"
                    >
                      <span className="h-0.5 w-full rounded-full bg-highlight" />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="relative h-80 sm:h-112 lg:h-128 xl:absolute xl:inset-0 xl:h-auto">
        <Image
          src="/workeatout-hero.webp"
          alt="Grönt äpple, hantlar, kettlebell, shaker och en skål med kyckling, ris och broccoli"
          fill
          preload
          sizes="100vw"
          className="object-cover object-right"
        />
        {/* Mjuk övergång från texten till bilden i mobilen. */}
        <div className="absolute inset-x-0 top-0 h-24 bg-linear-to-b from-nav to-transparent xl:hidden" />
      </div>
    </section>
  );
}
