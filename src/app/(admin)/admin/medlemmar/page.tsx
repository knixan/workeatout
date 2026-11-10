import type { Metadata } from "next";

import { AdminMembers } from "@/components/admin/admin-members";
import { memberPageSchema, memberSearchSchema } from "@/lib/schemas/member";
import { listMembers } from "@/lib/services/members";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Medlemmar – Admin – Workeatout",
};

export default async function AdminMembersPage({
  searchParams,
}: PageProps<"/admin/medlemmar">) {
  // Det riktiga skyddet – i varje adminsida, inte bara i layouten.
  const session = await requireAdmin();

  // ?sok= och ?sida= från adressen. Ogiltigt = alla medlemmar, sida 1.
  const { sok, sida } = await searchParams;
  const search = memberSearchSchema.parse(sok);
  const page = memberPageSchema.parse(sida);

  const list = await listMembers({ search, page });

  return (
    <AdminMembers list={list} search={search} currentUserId={session.user.id} />
  );
}
