import type { Metadata } from "next";

import { ArticlesSection } from "@/components/landing/articles-section";
import { FaqSection } from "@/components/landing/faq-section";
import { Hero } from "@/components/landing/hero";
import { MealsSection } from "@/components/landing/meals-section";
import { MemberSection } from "@/components/landing/member-section";
import { TrainingSection } from "@/components/landing/training-section";
import { getSession } from "@/lib/session";

const description =
  "Workeatout! är din guide till en hälsosam livsstil med näringsrika recept och effektiva träningsprogram – för alla nivåer.";

export const metadata: Metadata = {
  title: "Workeatout! – Ät bra. Träna smart. Lev bättre!",
  alternates: { canonical: "/" },
  description,
  openGraph: {
    title: "Workeatout! – Ät bra. Träna smart. Lev bättre!",
    description,
    type: "website",
    locale: "sv_SE",
    siteName: "Workeatout!",
    // Bilden kommer från src/app/opengraph-image.jpg.
  },
};

export default async function HomePage() {
  // Samma anrop som navbaren gör – cache gör att databasen bara frågas en gång.
  const session = await getSession();

  return (
    <main className="flex-1">
      <Hero signedIn={session !== null} />
      <MealsSection />
      <TrainingSection />
      <ArticlesSection />
      {session === null && <MemberSection />}
      <FaqSection />
    </main>
  );
}
