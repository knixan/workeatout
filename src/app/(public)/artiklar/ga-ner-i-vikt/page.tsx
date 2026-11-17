import type { Metadata } from "next";

import { LoseWeightArticle } from "@/components/articles/lose-weight-article";

const description =
  "Övervikt och viktnedgång: vad ska man tänka på? Om energibalans, matvanor som mättar, träning, sömn och vanliga fallgropar.";

export const metadata: Metadata = {
  title: "Gå ner i vikt – Workeatout",
  alternates: { canonical: "/artiklar/ga-ner-i-vikt" },
  description,
  openGraph: {
    title: "Gå ner i vikt – Workeatout",
    description,
    type: "article",
    locale: "sv_SE",
    siteName: "Workeatout!",
  },
};

export default function LoseWeightArticlePage() {
  return <LoseWeightArticle />;
}
