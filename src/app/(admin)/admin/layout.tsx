import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Admin – Workeatout",
  // Adminsidorna ska aldrig hamna i sökmotorer.
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  // Visar 404 för den som inte är admin, så att menyn aldrig syns. Men det här
  // är inte skyddet: en layout renderas inte om när man byter undersida, och
  // en sida kan hämtas utan den. Varje sida och action anropar requireAdmin().
  await requireAdmin();

  return <AdminShell>{children}</AdminShell>;
}
