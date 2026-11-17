import type { Metadata } from "next";

import { WeekOverview } from "@/components/week-plan/week-overview";
import { todayKey } from "@/lib/rules/diary-date";
import { getFoodDiary } from "@/lib/services/food-log";
import { getWeekPlan } from "@/lib/services/week-plan";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Min vecka – Workeatout",
};

export default async function WeekPage() {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser();

  // Bara läsning: menyn skapas när första receptet läggs till.
  const [plan, diary] = await Promise.all([
    getWeekPlan(user.id),
    getFoodDiary(user.id),
  ]);

  // Jag åt det här visas bara när matdagboken är startad (samtycke).
  const diaryToday = diary?.hasConsent ? todayKey(new Date()) : null;

  return <WeekOverview plan={plan} diaryToday={diaryToday} />;
}
