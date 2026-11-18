import { Dumbbell, Utensils } from "lucide-react";
import Link from "next/link";

import { weekPath, type WeekTab } from "@/lib/routes";
import { cn } from "@/lib/utils";

const TABS: { tab: WeekTab; label: string; icon: typeof Utensils }[] = [
  { tab: "kost", label: "Kost", icon: Utensils },
  { tab: "traning", label: "Träning", icon: Dumbbell },
];

type WeekTabsProps = {
  active: WeekTab;
};

/**
 * Kost | Träning på Min vecka. Länkar, inte flikar som byts i webbläsaren:
 * fliken står i adressen (`?flik=traning`), går att länka till och ligger kvar
 * vid omladdning. Servern hämtar bara det som visas.
 */
export function WeekTabs({ active }: WeekTabsProps) {
  return (
    <nav aria-label="Min vecka">
      <ul className="grid grid-cols-2 gap-1 rounded-xl bg-surface-3 p-1">
        {TABS.map(({ tab, label, icon: Icon }) => {
          const current = tab === active;
          return (
            <li key={tab}>
              <Link
                href={weekPath(tab)}
                aria-current={current ? "page" : undefined}
                scroll={false}
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-lg font-heading text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  current
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon aria-hidden className="size-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
