import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DiaryConsent } from "@/components/food-log/diary-consent";
import { DiaryOverview } from "@/components/food-log/diary-overview";
import { diaryPath, ROUTES } from "@/lib/routes";
import { isLoggableDate, todayKey } from "@/lib/rules/diary-date";
import { buildDiaryDay } from "@/lib/rules/food-log";
import { dateParamSchema } from "@/lib/schemas/food-log";
import { getDiaryEntries, getFoodDiary } from "@/lib/services/food-log";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Matdagbok – Workeatout",
};

export default async function DiaryPage({
  searchParams,
}: PageProps<"/dagbok">) {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser(ROUTES.diary);

  // Utan samtycke (eller med samtycke till en äldre text) visas bara rutan.
  const diary = await getFoodDiary(user.id);
  if (!diary?.hasConsent) {
    return <DiaryConsent renewal={diary !== null} />;
  }

  // ?datum= för att bläddra. Saknas → idag. I framtiden eller för långt
  // bak → tillbaka till idag.
  const today = todayKey(new Date());
  const date = dateParamSchema.parse((await searchParams).datum) ?? today;
  if (!isLoggableDate(date, today) || date > today) {
    redirect(diaryPath());
  }

  const entries = await getDiaryEntries(user.id, date);

  return (
    <DiaryOverview
      date={date}
      today={today}
      day={buildDiaryDay(entries)}
      kcalGoal={diary.kcalGoal}
    />
  );
}
