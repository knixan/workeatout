import type { Metadata } from "next";

import { TrainingOverview } from "@/components/training/training-overview";
import { parseTrainingSelection } from "@/lib/schemas/training";

export const metadata: Metadata = {
  title: "Träningsprogram – Workeatout",
  description:
    "9 träningsupplägg för styrka, muskler, former och kondition – 3, 4 eller 5 dagar i veckan.",
};

export default async function TrainingPage({
  searchParams,
}: PageProps<"/traning">) {
  // ?form= från startsidan eller filtret, ?dagar= från filtret.
  // Okänt värde = första formen och 3 dagar.
  const selected = parseTrainingSelection(await searchParams);

  return <TrainingOverview selected={selected} />;
}
