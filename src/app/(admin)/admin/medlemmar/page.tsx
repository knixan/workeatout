import type { Metadata } from "next";

import { AdminPlaceholder } from "@/components/admin/admin-placeholder";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Medlemmar – Admin – Workeatout",
};

export default async function AdminMembersPage() {
  // Det riktiga skyddet – i varje adminsida, inte bara i layouten.
  await requireAdmin();

  return <AdminPlaceholder title="Medlemmar" issue={27} />;
}
