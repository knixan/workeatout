import type { Metadata } from "next";

import { MaintainWeightArticle } from "@/components/articles/maintain-weight-article";

const description =
  "Hur behåller man vikten? Om energibalans över tid, tallriksmodellen, vanor som håller och balans utan förbud.";

export const metadata: Metadata = {
  title: "Behåll vikten – Workeatout",
  alternates: { canonical: "/artiklar/behalla-vikten" },
  description,
  openGraph: {
    title: "Behåll vikten – Workeatout",
    description,
    type: "article",
    locale: "sv_SE",
    siteName: "Workeatout!",
  },
};

export default function MaintainWeightArticlePage() {
  return <MaintainWeightArticle />;
}
