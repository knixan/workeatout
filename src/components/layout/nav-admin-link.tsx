"use client";

import { Shield } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import { isActiveLink } from "@/lib/rules/nav";
import { cn } from "@/lib/utils";

/**
 * Admin bredvid namnet i navbaren, bara för admins. Med sköld och ram, så att
 * den inte ser ut som en av de vanliga länkarna i menyn. Bara en genväg –
 * skyddet sitter i varje adminsida och action (requireAdmin). Markeras på
 * alla sidor under /admin. I mobilen syns bara ikonen.
 */
export function NavAdminLink() {
  const pathname = usePathname();
  const active = isActiveLink(pathname, ROUTES.admin);

  return (
    <Link
      href={ROUTES.admin}
      aria-label="Admin"
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center gap-1.5 rounded-md border font-heading text-sm font-semibold transition-colors outline-none hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-nav-highlight lg:h-10 lg:w-auto lg:px-3",
        active
          ? "border-nav-highlight text-nav-highlight"
          : "border-nav-secondary text-nav-foreground",
      )}
    >
      <Shield aria-hidden className="size-5 lg:size-4" />
      <span className="hidden lg:inline">Admin</span>
    </Link>
  );
}
