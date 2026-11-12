"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { MEMBER_LINKS, PUBLIC_LINKS } from "@/components/layout/nav-links";
import { isActiveLink } from "@/lib/rules/nav";
import { cn } from "@/lib/utils";

/** Kolumner i mobilens ikonrad. Hela klassnamn, så att Tailwind hittar dem. */
const GRID_COLS: Record<number, string> = {
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
};

type MainNavProps = {
  /**
   * Vilken meny. En sträng och inte själva listan: ikonerna är komponenter,
   * och de kan inte skickas från en serverkomponent till en klientkomponent.
   */
  variant: "public" | "member";
};

/**
 * Huvudmenyn. På stor skärm i mitten av navbaren. I mobilen en fast ikonrad
 * längst ner, nära tummen – med plats för hemknappen på iPhone (safe-area).
 */
export function MainNav({ variant }: MainNavProps) {
  // Admin ligger inte här utan bredvid namnet (NavAdminLink).
  const links = variant === "member" ? MEMBER_LINKS : PUBLIC_LINKS;
  const pathname = usePathname();

  return (
    <nav
      aria-label="Huvudmeny"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-nav-border bg-nav pb-[env(safe-area-inset-bottom)] lg:static lg:border-0 lg:bg-transparent lg:pb-0"
    >
      <ul
        className={cn(
          "grid font-heading text-[11px] font-medium text-nav-foreground lg:flex lg:items-center lg:gap-x-8 lg:text-sm xl:gap-x-10",
          // Kolumnerna räknas på det som syns i mobilen.
          GRID_COLS[links.filter((link) => link.show !== "desktop").length] ??
            "grid-cols-4",
        )}
      >
        {links.map(({ href, label, shortLabel, icon: Icon, show }) => {
          const active = isActiveLink(pathname, href);
          return (
            <li
              key={href}
              className={cn(
                show === "desktop" && "hidden lg:block",
                show === "mobile" && "lg:hidden",
              )}
            >
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-highlight lg:h-auto lg:border-b-2 lg:pb-1 lg:hover:border-nav-highlight",
                  active
                    ? "text-nav-highlight lg:border-nav-highlight lg:text-nav-foreground"
                    : "lg:border-transparent",
                )}
              >
                <Icon aria-hidden className="size-6 lg:hidden" />
                <span className="lg:hidden">{shortLabel ?? label}</span>
                <span className="hidden lg:inline">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
