import { Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type FilterChipProps = {
  href: string;
  active: boolean;
  children: ReactNode;
  className?: string;
};

/**
 * Ett val i ett filter (måltid, träningsform, dagar). En länk och inte en
 * knapp: valet hamnar i adressen, fungerar utan JavaScript och kan delas.
 * `scroll={false}` – sidan står kvar när man byter val.
 */
export function FilterChip({
  href,
  active,
  children,
  className,
}: FilterChipProps) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 font-heading text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
        active
          ? "border-secondary bg-secondary text-secondary-foreground hover:bg-secondary-hover"
          : "border-border-strong bg-card text-secondary hover:border-secondary",
        className,
      )}
    >
      {active && <Check aria-hidden className="size-4 shrink-0" />}
      {children}
    </Link>
  );
}
