"use client";

import { CircleUser } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import { isActiveLink } from "@/lib/rules/nav";
import { cn } from "@/lib/utils";

type AccountLinkProps = {
  name: string;
};

/**
 * Namnet i navbaren – en länk direkt till Mitt konto. Bredvid ligger
 * NavSignOutButton. I mobilen syns bara ikonen, men skärmläsaren läser namnet.
 */
export function AccountLink({ name }: AccountLinkProps) {
  const pathname = usePathname();
  const active = isActiveLink(pathname, ROUTES.account);

  return (
    <Link
      href={ROUTES.account}
      aria-label={`Mitt konto – ${name}`}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-11 max-w-48 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium transition-colors outline-none hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-nav-highlight",
        active ? "text-nav-highlight" : "text-nav-foreground",
      )}
    >
      <CircleUser aria-hidden className="size-6 shrink-0" />
      <span className="hidden truncate lg:inline">{name}</span>
    </Link>
  );
}
