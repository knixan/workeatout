import type { Metadata } from "next";

import { NotFoundView } from "@/components/layout/not-found-view";

export const metadata: Metadata = {
  title: "Sidan finns inte – Workeatout",
};

// Visas för okända adresser och när en sida anropar notFound(): ett
// avpublicerat recept, och adminsidorna för den som inte är admin.
export default function NotFound() {
  return <NotFoundView />;
}
