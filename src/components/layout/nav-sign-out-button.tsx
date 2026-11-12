"use client";

import { LogOut } from "lucide-react";

import { useSignOut } from "@/components/account/use-sign-out";

/** Liten logga ut-ikon bredvid namnet i navbaren. Skärmläsaren läser "Logga ut". */
export function NavSignOutButton() {
  const { pending, signOut } = useSignOut();

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={pending}
      aria-busy={pending || undefined}
      aria-label={pending ? "Loggar ut" : "Logga ut"}
      title="Logga ut"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-nav-foreground transition-colors outline-none hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-nav-highlight disabled:opacity-60"
    >
      <LogOut aria-hidden className="size-5" />
    </button>
  );
}
