import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DiaryAddOverview } from "@/components/food-log/diary-add-overview";
import { DIARY_ADD_METHODS, ROUTES, type DiaryAddMethod } from "@/lib/routes";
import { currentHour, isLoggableDate, todayKey } from "@/lib/rules/diary-date";
import { defaultDiaryMeal } from "@/lib/rules/food-log";
import {
  dateParamSchema,
  foodSearchSchema,
  mealParamSchema,
} from "@/lib/schemas/food-log";
import { getFoodDiary, getRecentFoods } from "@/lib/services/food-log";
import { searchFoods } from "@/lib/services/foods";
import { getGeminiKeyStatus } from "@/lib/services/gemini-credentials";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Lägg till – Matdagbok – Workeatout",
};

function parseMethod(value: unknown): DiaryAddMethod {
  return DIARY_ADD_METHODS.find((method) => method === value) ?? "sok";
}

export default async function DiaryAddPage({
  searchParams,
}: PageProps<"/dagbok/lagg-till">) {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser(ROUTES.diaryAdd);

  // Utan samtycke finns inget att logga i – dagboken frågar först.
  const diary = await getFoodDiary(user.id);
  if (!diary?.hasConsent) {
    redirect(ROUTES.diary);
  }

  // ?datum=&maltid= från dagboken. Saknas de: idag och en måltid efter klockan.
  const { datum, maltid, satt, sok } = await searchParams;
  const now = new Date();
  const today = todayKey(now);
  const parsedDate = dateParamSchema.parse(datum);
  const date =
    parsedDate && isLoggableDate(parsedDate, today) && parsedDate <= today
      ? parsedDate
      : today;
  const meal =
    mealParamSchema.parse(maltid) ?? defaultDiaryMeal(currentHour(now));
  const method = parseMethod(satt);
  const query = method === "sok" ? foodSearchSchema.parse(sok) : "";

  const [results, recent, geminiKey] = await Promise.all([
    query ? searchFoods(query) : [],
    method === "sok" && !query ? getRecentFoods(user.id) : [],
    method === "foto" ? getGeminiKeyStatus(user.id) : null,
  ]);

  return (
    <DiaryAddOverview
      date={date}
      today={today}
      meal={meal}
      method={method}
      query={query}
      results={results}
      recent={recent}
      photo={{
        hasConsent: diary.hasPhotoConsent,
        hasKey: geminiKey?.lastFour != null,
      }}
    />
  );
}
