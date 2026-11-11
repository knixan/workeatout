import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib/routes";
import {
  MEAL_SLOT_LABELS,
  dayLabel,
  type WeekTarget,
} from "@/lib/schemas/meal-plan";

type WeekTargetBannerProps = {
  target: WeekTarget;
};

/** Överst i receptlistan när man kommer från Lägg till/Byt i veckan. */
export function WeekTargetBanner({ target }: WeekTargetBannerProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-secondary bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-heading font-semibold">
        Välj ett recept till {dayLabel(target.day).toLowerCase()},{" "}
        {MEAL_SLOT_LABELS[target.slot].toLowerCase()}
      </p>
      <Link
        href={ROUTES.week}
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Tillbaka till veckan
      </Link>
    </div>
  );
}
