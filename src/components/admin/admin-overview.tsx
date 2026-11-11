import { BookOpen, CalendarDays, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ROUTES } from "@/lib/routes";
import {
  ACTIVE_DAYS,
  type AdminOverview as AdminOverviewData,
} from "@/lib/services/admin-overview";
import { cn } from "@/lib/utils";

type AdminOverviewProps = {
  overview: AdminOverviewData;
};

const formatNumber = new Intl.NumberFormat("sv-SE").format;

/** /admin: antal medlemmar, recept och aktiva menyer. */
export function AdminOverview({ overview }: AdminOverviewProps) {
  const { members, recipes, activeMealPlans } = overview;

  return (
    <>
      <AdminPageHeader title="Översikt" />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={Users}
          label="Medlemmar"
          value={members.total}
          detail={`varav ${formatNumber(members.verified)} med bekräftad e-post`}
          href={ROUTES.adminMembers}
        />
        <StatCard
          icon={BookOpen}
          label="Publicerade recept"
          value={recipes.published}
          detail={`${formatNumber(recipes.unpublished)} opublicerade`}
          href={ROUTES.adminRecipes}
        />
        <StatCard
          icon={CalendarDays}
          label="Aktiva menyer"
          value={activeMealPlans}
          detail={`recept tillagt de senaste ${ACTIVE_DAYS} dagarna`}
        />
      </ul>
    </>
  );
}

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: number;
  detail: string;
  /** Sidan där man hanterar det som räknas. */
  href?: string;
};

function StatCard({ icon: Icon, label, value, detail, href }: StatCardProps) {
  const content = (
    <>
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon aria-hidden className="size-4" />
        {label}
      </div>
      <p className="mt-2 font-heading text-3xl font-semibold tracking-tight">
        {formatNumber(value)}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </>
  );

  const cardClass =
    "block h-full rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm";

  return (
    <li>
      {href ? (
        <Link
          href={href}
          className={cn(
            cardClass,
            "transition-colors hover:border-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
          )}
        >
          {content}
        </Link>
      ) : (
        <div className={cardClass}>{content}</div>
      )}
    </li>
  );
}
