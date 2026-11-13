import type { Metadata } from "next";

import { TrainingArticle } from "@/components/articles/training-article";

const description =
  "Vad händer egentligen med kroppen när vi tränar regelbundet? Om musklerna, hjärtat, skelettet, hjärnan och hur mycket vi behöver träna.";

export const metadata: Metadata = {
  title: "Vad händer när vi tränar? – Workeatout",
  alternates: { canonical: "/artiklar/vad-hander-nar-vi-tranar" },
  description,
  openGraph: {
    title: "Vad händer när vi tränar? – Workeatout",
    description,
    type: "article",
    locale: "sv_SE",
    siteName: "Workeatout!",
  },
};

export default function TrainingArticlePage() {
  return <TrainingArticle />;
}
