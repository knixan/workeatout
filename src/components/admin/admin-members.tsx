import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSearch } from "@/components/admin/admin-search";
import { MemberActions } from "@/components/admin/member-actions";
import { ROUTES, adminMembersPath } from "@/lib/routes";
import { canManageMember } from "@/lib/rules/members";
import { isAdmin } from "@/lib/rules/permissions";
import { MEMBER_SEARCH_MAX, ROLE_LABELS } from "@/lib/schemas/member";
import type { AdminMember, AdminMemberList } from "@/lib/services/members";
import { cn } from "@/lib/utils";

type AdminMembersProps = {
  list: AdminMemberList;
  /** Nuvarande sökning, eller undefined för alla. */
  search: string | undefined;
  /** Admins eget id – det kontot går inte att ändra här. */
  currentUserId: string;
};

const registeredFormat = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "medium",
  timeZone: "Europe/Stockholm",
});

/**
 * /admin/medlemmar: sök, byt roll, spärra och radera. Bara det admin behöver
 * för att hantera kontot – aldrig veckomenyn eller annan hälsodata.
 */
export function AdminMembers({
  list,
  search,
  currentUserId,
}: AdminMembersProps) {
  const { members, total, page, pageCount } = list;

  return (
    <>
      <AdminPageHeader
        title="Medlemmar"
        description="Konton och roller. Medlemmarnas veckomenyer syns inte här."
      />

      <AdminSearch
        action={ROUTES.adminMembers}
        search={search}
        id="medlem-sok"
        label="Sök namn eller e-post"
        maxLength={MEMBER_SEARCH_MAX}
      />

      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {search
          ? `${total} träffar på ”${search}”`
          : `${total} ${total === 1 ? "medlem" : "medlemmar"}`}
      </p>

      {members.length > 0 ? (
        <ul className="mt-4 divide-y divide-divider rounded-xl border border-border bg-card">
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              isSelf={!canManageMember(currentUserId, member.id)}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border-strong bg-card p-6 text-muted-foreground">
          {search
            ? "Ingen medlem matchar sökningen."
            : "Här finns inga medlemmar än."}
        </p>
      )}

      {pageCount > 1 && (
        <Pagination search={search} page={page} pageCount={pageCount} />
      )}
    </>
  );
}

function MemberRow({
  member,
  isSelf,
}: {
  member: AdminMember;
  isSelf: boolean;
}) {
  const { id, name, email, emailVerified, createdAt, banned } = member;
  const admin = isAdmin(member.role);

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-medium break-words">
          {name}
          {isSelf && <Badge className="border border-border-strong">Du</Badge>}
          {admin && (
            <Badge className="bg-secondary text-secondary-foreground">
              {ROLE_LABELS.admin}
            </Badge>
          )}
          {banned && (
            <Badge className="bg-highlight text-highlight-foreground">
              Spärrad
            </Badge>
          )}
        </p>
        <p className="mt-0.5 text-sm break-all text-muted-foreground">
          {email}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <span>
            Registrerad{" "}
            <time dateTime={createdAt.toISOString()}>
              {registeredFormat.format(createdAt)}
            </time>
          </span>
          <span aria-hidden>·</span>
          <span>{emailVerified ? "E-post bekräftad" : "Inte bekräftad"}</span>
          {!admin && (
            <>
              <span aria-hidden>·</span>
              <span>{ROLE_LABELS.user}</span>
            </>
          )}
        </p>
      </div>
      {!isSelf && (
        <MemberActions
          memberId={id}
          name={name}
          isAdmin={admin}
          banned={banned}
        />
      )}
    </li>
  );
}

function Badge({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs font-medium text-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Pagination({
  search,
  page,
  pageCount,
}: {
  search: string | undefined;
  page: number;
  pageCount: number;
}) {
  const linkClass =
    // Ingen bakgrund vid hover: grön text på Surface 3 är inte räknad (#19).
    "inline-flex h-11 items-center gap-1 rounded-md px-3 text-sm font-medium text-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

  return (
    <nav
      aria-label="Sidor"
      className="mt-4 flex items-center justify-between gap-2"
    >
      {page > 1 ? (
        <Link
          href={adminMembersPath({ search, page: page - 1 })}
          className={linkClass}
        >
          <ChevronLeft aria-hidden className="size-4" />
          Föregående
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-muted-foreground">
        Sida {page} av {pageCount}
      </p>
      {page < pageCount ? (
        <Link
          href={adminMembersPath({ search, page: page + 1 })}
          className={linkClass}
        >
          Nästa
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
