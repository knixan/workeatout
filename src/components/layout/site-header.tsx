import { LogIn } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AccountLink } from "@/components/layout/account-link";
import { MainNav } from "@/components/layout/main-nav";
import { NavAdminLink } from "@/components/layout/nav-admin-link";
import { NavSignOutButton } from "@/components/layout/nav-sign-out-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ROUTES } from "@/lib/routes";
import { isAdmin } from "@/lib/rules/permissions";
import { getSession } from "@/lib/session";

/**
 * Navbaren, mörkgrön i båda lägena som i v1. Visar olika menyer för
 * utloggade och inloggade. Sessionen läses här bara för att välja meny –
 * varje sida kontrollerar inloggningen själv.
 */
export async function SiteHeader() {
  const session = await getSession();
  // Bara det menyn behöver – aldrig hela user-objektet till klienten.
  const user = session
    ? { name: session.user.name, isAdmin: isAdmin(session.user.role) }
    : null;

  return (
    <header className="sticky top-0 z-50 border-b border-nav-border bg-nav text-nav-foreground shadow-md">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:h-16 lg:grid-cols-[1fr_auto_1fr] lg:px-12">
        <Link
          href={ROUTES.home}
          aria-label="Workeatout! startsida"
          className="w-fit shrink-0 rounded-md focus-visible:ring-2 focus-visible:ring-nav-highlight focus-visible:outline-none"
        >
          <Image
            src="/navbar-loggo.png"
            alt="Workeatout!"
            width={1420}
            height={410}
            preload
            sizes="(min-width: 768px) 160px, 112px"
            className="h-auto w-28 md:w-40"
          />
        </Link>

        <MainNav variant={user ? "member" : "public"} />

        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          <ThemeToggle />
          {user ? (
            <>
              {user.isAdmin && <NavAdminLink />}
              <AccountLink name={user.name} />
              <NavSignOutButton />
            </>
          ) : (
            <>
              <Link
                href={ROUTES.signUp}
                className="inline-flex h-11 items-center rounded-md bg-highlight px-3 font-heading text-sm font-semibold whitespace-nowrap text-highlight-foreground transition-colors hover:bg-highlight-hover focus-visible:ring-2 focus-visible:ring-nav-foreground focus-visible:outline-none sm:h-10 sm:px-4"
              >
                Bli medlem!
              </Link>
              <Link
                href={ROUTES.signIn}
                className="inline-flex size-11 items-center justify-center gap-2 rounded-md border border-nav-secondary font-heading text-sm font-semibold whitespace-nowrap text-nav-foreground transition-colors hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-nav-highlight focus-visible:outline-none sm:h-10 sm:w-auto sm:px-4"
              >
                <LogIn aria-hidden className="size-5 sm:size-4" />
                {/* Bara ikonen i mobilen – annars får raden inte plats. */}
                <span className="sr-only sm:not-sr-only">Logga in</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
