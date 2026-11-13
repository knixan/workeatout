import {
  ArrowRight,
  Dumbbell,
  Footprints,
  HeartPulse,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/landing/section-heading";
import { trainingForForm } from "@/lib/routes";
import { TRAINING_FORMS, type TrainingForm } from "@/lib/schemas/training";

const FORM_ICONS: Record<TrainingForm, LucideIcon> = {
  "styrka-puls": HeartPulse,
  "muskler-former": Dumbbell,
  "muskler-kondition": Footprints,
};

/** Bilden överst i kortet. `position` håller ansiktet i bild när den beskärs. */
const FORM_IMAGES: Record<TrainingForm, { src: string; position: string }> = {
  "styrka-puls": { src: "/site/styrka-o-puls-1000.jpg", position: "55% 30%" },
  "muskler-former": {
    src: "/site/styrka-former-1000.jpg",
    position: "35% 35%",
  },
  "muskler-kondition": {
    src: "/site/muskler-kondition-1000.jpg",
    position: "65% 25%",
  },
};

/** "Träning": ett kort per träningsform, som leder till Träningsprogram (/traning). */
export function TrainingSection() {
  return (
    <section
      id="traningsprogram"
      aria-labelledby="traningsprogram-rubrik"
      className="scroll-mt-20 px-4 pt-4 pb-16 sm:px-6 lg:scroll-mt-24"
    >
      <SectionHeading
        id="traningsprogram-rubrik"
        icon={Dumbbell}
        title="Träning"
        subtitle="Välj din träningsform och träna 3, 4 eller 5 dagar i veckan"
      />
      <ul className="mx-auto mt-8 grid max-w-6xl gap-6 md:grid-cols-3">
        {TRAINING_FORMS.map(({ id, label, description }) => {
          const Icon = FORM_ICONS[id];
          const image = FORM_IMAGES[id];
          return (
            <li key={id} className="flex">
              <Link
                href={trainingForForm(id)}
                className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-md transition-shadow hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                <div className="relative aspect-16/10 w-full">
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 370px, (min-width: 768px) 33vw, 100vw"
                    className="object-cover"
                    style={{ objectPosition: image.position }}
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="flex items-center gap-2.5 font-heading text-xl font-semibold text-primary">
                    <Icon
                      aria-hidden
                      className="size-6 shrink-0 text-secondary"
                    />
                    {label}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed">
                    {description}
                  </p>
                  <span className="mt-4 flex items-center gap-1.5 font-heading text-sm font-semibold text-highlight">
                    Visa upplägg
                    <ArrowRight aria-hidden className="size-4" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
