import type { Metadata } from "next";

import { AdminOverview } from "@/components/admin/admin-overview";
import { getAdminOverview } from "@/lib/services/admin-overview";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Översikt – Admin – Workeatout",
};

export default async function AdminOverviewPage() {
  // Det riktiga skyddet – i varje adminsida, inte bara i layouten.
  await requireAdmin();

  const overview = await getAdminOverview();

  return <AdminOverview overview={overview} />;
}
