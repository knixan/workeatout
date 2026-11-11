import { Apple, Dumbbell, Gift, Heart, Leaf } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ROUTES } from "@/lib/routes";

const features = [
  { icon: Apple, label: "Hälsosamma recept" },
  { icon: Dumbbell, label: "Träningsprogram för alla" },
  { icon: Leaf, label: "En balanserad livsstil" },
  { icon: Heart, label: "Resultat du känner" },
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

          <p className="mt-4 flex max-w-md items-start gap-2 text-sm leading-relaxed text-nav-muted">
            <Gift
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-nav-highlight"
            />
            {/* Samma löfte som i villkoren (terms-of-service.tsx). */}
            <span>
              Just nu är Workeatout gratis att använda. Längre fram blir det en
              månadsavgift. Besked i god tid och då väljer du om du vill
              fortsätta.
            </span>
          </p>

          <ul className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-4">
            {features.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex flex-col items-center gap-2 text-center text-xs leading-snug 2xl:text-sm"
              >
                <Icon aria-hidden className="size-8 text-nav-secondary" />
                {label}
              </li>
            ))}
          </ul>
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
