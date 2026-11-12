"use client";

import { Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import { isActiveLink } from "@/lib/rules/nav";
import { cn } from "@/lib/utils";

type AccountLinkProps = {
  name: string;
};

/**
 * Namnet i navbaren – en länk direkt till Mitt konto, med kugghjul så att det
 * syns att inställningarna finns där. Bredvid ligger NavSignOutButton. Bara på
 * stor skärm: i mobilen ligger Konto i ikonraden längst ner (MEMBER_LINKS).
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
        "hidden h-11 max-w-48 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium transition-colors outline-none hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-nav-highlight lg:inline-flex",
        active ? "text-nav-highlight" : "text-nav-foreground",
      )}
    >
      <Settings aria-hidden className="size-5 shrink-0" />
      <span className="truncate">{name}</span>
    </Link>
  );
}
