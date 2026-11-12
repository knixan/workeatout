import { Download } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Laddar ner användarens uppgifter som en JSON-fil (#43). En vanlig länk, inte
 * next/link: filen kommer från en route handler, och Link skulle förhämta den.
 */
export function DownloadDataLink() {
  return (
    <a
      href={ROUTES.accountExport}
      download
      className={cn(
        buttonVariants({ variant: "outline" }),
        "h-11 w-full text-sm font-semibold",
      )}
    >
      <Download aria-hidden="true" />
      Ladda ner mina uppgifter
    </a>
  );
}
