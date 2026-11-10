import type { Metadata } from "next";

import { WeekPlaceholder } from "@/components/week-plan/week-placeholder";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Min vecka – Workeatout",
};

export default async function WeekPage() {
  // Den riktiga inloggningskontrollen – proxy.ts omdirigerar bara.
  const session = await requireUser();

  return <WeekPlaceholder name={session.user.name} />;
}
