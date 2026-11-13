import type { Metadata } from "next";

import { TermsOfService } from "@/components/legal/terms-of-service";

export const metadata: Metadata = {
  title: "Villkor – Workeatout",
  alternates: { canonical: "/villkor" },
  description: "Villkoren för att använda Workeatout.",
};

export default function TermsPage() {
  return <TermsOfService />;
}
