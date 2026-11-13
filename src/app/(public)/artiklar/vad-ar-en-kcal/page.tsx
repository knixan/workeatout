import type { Metadata } from "next";

import { KcalArticle } from "@/components/articles/kcal-article";

const description =
  "Vad är en kcal? Och spelar det roll vad vi äter, även om kalorimängden är densamma? Om kanelbullen, yoghurten och blåbären.";

export const metadata: Metadata = {
  title: "Vad är en kcal? – Workeatout",
  alternates: { canonical: "/artiklar/vad-ar-en-kcal" },
  description,
  openGraph: {
    title: "Vad är en kcal? – Workeatout",
    description,
    type: "article",
    locale: "sv_SE",
    siteName: "Workeatout!",
  },
};

export default function KcalArticlePage() {
  return <KcalArticle />;
}
