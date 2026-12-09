import type { Metadata } from "next";

import { DownloadAppView } from "@/components/pwa/download-app-view";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Ladda ner appen – Workeatout",
  alternates: { canonical: ROUTES.app },
  description:
    "Ladda ner Workeatout till Android, eller lägg appen på hemskärmen i iPhone.",
};

export default function DownloadAppPage() {
  return <DownloadAppView />;
}
