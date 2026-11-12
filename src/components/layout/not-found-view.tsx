import { BookOpen, Home, SearchX } from "lucide-react";
import Link from "next/link";

import {
  STATUS_ACTION_CLASS,
  StatusPage,
} from "@/components/layout/status-page";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * 404. Samma sida för en felskriven adress, ett avpublicerat recept och
 * adminsidorna, så att ingen ska kunna se att adminsidorna finns.
 */
export function NotFoundView() {
  return (
    <StatusPage
      icon={SearchX}
      title="Sidan finns inte"
      actions={
        <>
          <Link
            href={ROUTES.home}
            className={cn(
              buttonVariants(),
              STATUS_ACTION_CLASS,
              "hover:bg-primary-hover",
            )}
          >
            <Home aria-hidden />
            Till startsidan
          </Link>
          <Link
            href={ROUTES.recipes}
            className={cn(
              buttonVariants({ variant: "outline" }),
              STATUS_ACTION_CLASS,
            )}
          >
            <BookOpen aria-hidden />
            Till recepten
          </Link>
        </>
      }
    >
      <p>
        Adressen kan vara felskriven, eller så har sidan tagits bort. Ett recept
        som inte finns längre syns inte heller här.
      </p>
    </StatusPage>
  );
}
