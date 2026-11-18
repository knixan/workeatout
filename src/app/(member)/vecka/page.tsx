import type { Metadata } from "next";

import { TrainingPlanOverview } from "@/components/training-plan/training-plan-overview";
import { WeekOverview } from "@/components/week-plan/week-overview";
import { parseWeekTab, weekPath } from "@/lib/routes";
import { todayKey } from "@/lib/rules/diary-date";
import { getFoodDiary } from "@/lib/services/food-log";
import { getTrainingPlan } from "@/lib/services/training-plan";
import { getWeekPlan } from "@/lib/services/week-plan";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Min vecka – Workeatout",
};

export default async function WeekPage({ searchParams }: PageProps<"/vecka">) {
  // ?flik=traning visar träningsschemat, annars menyn.
  const tab = parseWeekTab((await searchParams).flik);

  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser(weekPath(tab));

  if (tab === "traning") {
    // Bara läsning: schemat skapas när första momentet läggs till.
    const plan = await getTrainingPlan(user.id);
    return <TrainingPlanOverview plan={plan} />;
  }

  // Bara läsning: menyn skapas när första receptet läggs till.
  const [plan, diary] = await Promise.all([
    getWeekPlan(user.id),
    getFoodDiary(user.id),
  ]);

  // Jag åt det här visas bara när matdagboken är startad (samtycke).
  const diaryToday = diary?.hasConsent ? todayKey(new Date()) : null;

  return <WeekOverview plan={plan} diaryToday={diaryToday} />;
}
