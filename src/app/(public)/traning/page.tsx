import type { Metadata } from "next";

import { TrainingOverview } from "@/components/training/training-overview";
import { parseTrainingSelection } from "@/lib/schemas/training";
import { countTrainingExercises } from "@/lib/services/training-plan";
import { getSession } from "@/lib/session";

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

  // Inloggad: Lägg i min vecka, och frågan innan ett schema med moment ersätts.
  const session = await getSession();
  const exerciseCount = session
    ? await countTrainingExercises(session.user.id)
    : null;

  return <TrainingOverview selected={selected} exerciseCount={exerciseCount} />;
}
