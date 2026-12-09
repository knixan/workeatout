import type { Metadata } from "next";

import { OfflineView } from "@/components/pwa/offline-view";

export const metadata: Metadata = {
  title: "Du är offline – Workeatout",
  robots: { index: false },
};

// Sparas i förväg av service workern (src/lib/pwa/sw.ts) och visas när en sida
// inte går att hämta utan nät.
export default function OfflinePage() {
  return <OfflineView />;
}
