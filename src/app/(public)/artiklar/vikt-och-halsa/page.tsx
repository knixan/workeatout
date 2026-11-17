import type { Metadata } from "next";

import { WeightHealthArticle } from "@/components/articles/weight-health-article";

const description =
  "Hur påverkar undervikt och övervikt hälsan? Och hur tar man hand om kroppen utan vikthets?";

export const metadata: Metadata = {
  title: "Vikt och hälsa – Workeatout",
  alternates: { canonical: "/artiklar/vikt-och-halsa" },
  description,
  openGraph: {
    title: "Vikt och hälsa – Workeatout",
    description,
    type: "article",
    locale: "sv_SE",
    siteName: "Workeatout!",
  },
};

export default function WeightHealthArticlePage() {
  return <WeightHealthArticle />;
}
