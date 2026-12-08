import type { Metadata } from "next";

import { AccountOverview } from "@/components/account/account-overview";
import { ROUTES } from "@/lib/routes";
import { getFoodDiary } from "@/lib/services/food-log";
import { getGeminiKeyStatus } from "@/lib/services/gemini-credentials";
import { getPortionLevel } from "@/lib/services/portion";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Mitt konto – Workeatout",
};

export default async function AccountPage() {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser(ROUTES.account);
  const [portionLevel, diary, geminiKey] = await Promise.all([
    getPortionLevel(user.id),
    getFoodDiary(user.id),
    getGeminiKeyStatus(user.id),
  ]);

  // Bara det sidan visar – aldrig hela user-objektet till klienten.
  return (
    <AccountOverview
      name={user.name}
      email={user.email}
      portionLevel={portionLevel}
      diaryConsentedAt={diary?.consentedAt ?? null}
      geminiKey={geminiKey}
      photoConsentedAt={diary?.hasPhotoConsent ? diary.photoConsentedAt : null}
    />
  );
}
