import type { Metadata } from "next";

import { AccountOverview } from "@/components/account/account-overview";
import type { DeleteConfirmation } from "@/components/account/delete-account-dialog";
import { env } from "@/lib/env";
import { ROUTES } from "@/lib/routes";
import { isRecentSignIn } from "@/lib/rules/session-freshness";
import { configuredSocialProviders } from "@/lib/rules/social-providers";
import { getSignInMethods } from "@/lib/services/account";
import { getFoodDiary } from "@/lib/services/food-log";
import { getGeminiKeyStatus } from "@/lib/services/gemini-credentials";
import { getPortionLevel } from "@/lib/services/portion";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Mitt konto – Workeatout",
};

export default async function AccountPage() {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user, session } = await requireUser(ROUTES.account);
  const [portionLevel, diary, geminiKey, signIn] = await Promise.all([
    getPortionLevel(user.id),
    getFoodDiary(user.id),
    getGeminiKeyStatus(user.id),
    getSignInMethods(user.id),
  ]);

  // Hur raderingen bekräftas. deleteAccount kontrollerar samma sak igen.
  // Att logga in igen går bara med tjänster som fortfarande har nycklar.
  const reauthProviders = signIn.providers.filter((p) =>
    configuredSocialProviders(env).includes(p),
  );
  const deleteConfirmation: DeleteConfirmation = signIn.hasPassword
    ? { mode: "password" }
    : isRecentSignIn(new Date(session.createdAt))
      ? { mode: "recent" }
      : { mode: "reauth", providers: reauthProviders };

  // Bara det sidan visar – aldrig hela user-objektet till klienten.
  return (
    <AccountOverview
      name={user.name}
      email={user.email}
      portionLevel={portionLevel}
      diaryConsentedAt={diary?.consentedAt ?? null}
      geminiKey={geminiKey}
      photoConsentedAt={diary?.hasPhotoConsent ? diary.photoConsentedAt : null}
      hasPassword={signIn.hasPassword}
      providers={signIn.providers}
      deleteConfirmation={deleteConfirmation}
    />
  );
}
