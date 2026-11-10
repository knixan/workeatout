import type { Metadata } from "next";

import { AccountOverview } from "@/components/account/account-overview";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Mitt konto – Workeatout",
};

export default async function AccountPage() {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser();

  // Bara det sidan visar – aldrig hela user-objektet till klienten.
  return <AccountOverview name={user.name} email={user.email} />;
}
