import "server-only";

import { prisma } from "@/lib/prisma";
import {
  clampPage,
  MEMBERS_PER_PAGE,
  pageCount,
  pageOffset,
} from "@/lib/rules/members";

// Medlemslistan i admin (/admin/medlemmar). Bara fälten admin behöver för att
// hantera konton – aldrig veckomenyn eller annan hälsodata, och ingen export.
// Tar inget userId: listan är inte en användares egen data. Anroparen
// kontrollerar att det är en admin (requireAdmin) innan den hämtar listan.
// Skrivningarna (roll, spärr, radering) går via better-auth i
// src/lib/actions/admin-members.ts, som loggar ut och städar efter sig.
//
// Prisma i stället för better-auths listUsers: den söker bara i ett fält åt
// gången och skulle returnera hela user-objektet.

export type AdminMember = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  createdAt: Date;
  /** Som i databasen – kan vara flera roller ("user,admin") eller null. */
  role: string | null;
  banned: boolean;
};

export type AdminMemberList = {
  members: AdminMember[];
  /** Antal träffar totalt (alla sidor). */
  total: number;
  /** Sidan som visas – en för stor sida blir den sista. */
  page: number;
  pageCount: number;
};

/**
 * En sida med medlemmar, nyast först. `search` hittar delar av namnet eller
 * e-posten, utan hänsyn till stora och små bokstäver.
 */
export async function listMembers({
  search,
  page,
}: {
  search: string | undefined;
  page: number;
}): Promise<AdminMemberList> {
  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : undefined;

  const total = await prisma.user.count({ where });
  const currentPage = clampPage(page, total);

  const members = await prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      createdAt: true,
      role: true,
      banned: true,
    },
    // id som andra nyckel: samma ordning varje gång, även med samma tid.
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: pageOffset(currentPage),
    take: MEMBERS_PER_PAGE,
  });

  return {
    members: members.map((member) => ({
      ...member,
      banned: member.banned ?? false,
    })),
    total,
    page: currentPage,
    pageCount: pageCount(total),
  };
}
