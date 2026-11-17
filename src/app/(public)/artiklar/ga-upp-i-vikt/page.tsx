import type { Metadata } from "next";

import { GainWeightArticle } from "@/components/articles/gain-weight-article";

const description =
  "Hur går man upp i vikt på ett hälsosamt sätt? Om undervikt, näringsrik mat med mycket energi, styrketräning och när man ska söka hjälp.";

export const metadata: Metadata = {
  title: "Gå upp i vikt – Workeatout",
  alternates: { canonical: "/artiklar/ga-upp-i-vikt" },
  description,
  openGraph: {
    title: "Gå upp i vikt – Workeatout",
    description,
    type: "article",
    locale: "sv_SE",
    siteName: "Workeatout!",
  },
};

export default function GainWeightArticlePage() {
  return <GainWeightArticle />;
}
