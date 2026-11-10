"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ADMIN_LINKS } from "@/components/admin/admin-links";
import { isActiveLink } from "@/lib/rules/nav";
import { cn } from "@/lib/utils";

/**
 * Adminmenyn. I mobilen en rad överst som går att svepa i sidled, på stor
 * skärm en lista till vänster. Klientkomponent för att markera aktiv sida.
 */
export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Adminmeny" className="-mx-4 lg:mx-0">
      <ul className="flex gap-2 overflow-x-auto px-4 pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0">
        {ADMIN_LINKS.map(({ href, label, icon: Icon, exact }) => {
          const active = isActiveLink(pathname, href, { exact });
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-2 rounded-full border px-4 font-heading text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none lg:rounded-md lg:border-0 lg:px-3",
                  active
                    ? "border-secondary bg-secondary text-secondary-foreground hover:bg-secondary-hover"
                    : "border-border-strong bg-card text-foreground hover:bg-accent lg:bg-transparent",
                )}
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
