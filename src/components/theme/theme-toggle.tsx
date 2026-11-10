"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

/** Inget att prenumerera på – används bara för att veta om vi är i webbläsaren. */
const subscribe = () => () => {};

/**
 * Sol/måne i navbaren. Servern vet inte vilket läge användaren valt (det
 * ligger i localStorage), så ikonen väljs med CSS (`dark:`) och texten för
 * skärmläsare sätts först i webbläsaren – annars blir det hydreringsfel.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // false på servern och under hydreringen, true efteråt.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";

  const label = !mounted
    ? "Byt mellan ljust och mörkt läge"
    : isDark
      ? "Byt till ljust läge"
      : "Byt till mörkt läge";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-md text-nav-foreground transition-colors hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-nav-highlight focus-visible:outline-none",
        className,
      )}
    >
      {/* I mörkt läge visas solen (byt till ljust), i ljust månen. */}
      <Sun aria-hidden className="hidden size-5 dark:block" />
      <Moon aria-hidden className="size-5 dark:hidden" />
    </button>
  );
}
