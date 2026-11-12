import type { Metadata } from "next";

import { AccountOverview } from "@/components/account/account-overview";
import { ROUTES } from "@/lib/routes";
import { getPortionLevel } from "@/lib/services/portion";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Mitt konto – Workeatout",
};

export default async function AccountPage() {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const { user } = await requireUser(ROUTES.account);
  const portionLevel = await getPortionLevel(user.id);

  // Bara det sidan visar – aldrig hela user-objektet till klienten.
  return (
    <AccountOverview
      name={user.name}
      email={user.email}
      portionLevel={portionLevel}
    />
  );
}
