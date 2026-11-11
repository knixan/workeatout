import type { Metadata } from "next";

import { WeekOverview } from "@/components/week-plan/week-overview";
import { getWeekPlan } from "@/lib/services/week-plan";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Min vecka – Workeatout",
};

export default async function WeekPage() {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser();

  // Bara läsning: menyn skapas när första receptet läggs till.
  const plan = await getWeekPlan(user.id);

  return <WeekOverview plan={plan} />;
}
