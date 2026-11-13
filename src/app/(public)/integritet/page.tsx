import type { Metadata } from "next";

import { PrivacyPolicy } from "@/components/legal/privacy-policy";

export const metadata: Metadata = {
  title: "Integritetspolicy – Workeatout",
  alternates: { canonical: "/integritet" },
  description:
    "Vilka uppgifter Workeatout sparar om dig, varför och hur länge – och hur du raderar dem.",
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
