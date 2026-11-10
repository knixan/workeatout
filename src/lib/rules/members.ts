// Regler för medlemmar i admin (/admin/medlemmar). Rena funktioner – ingen
// databas – så att de går att testa. Används av src/lib/actions/admin-members.ts.

/** Så många medlemmar visas per sida i listan. */
export const MEMBERS_PER_PAGE = 50;

/**
 * Får admin ändra den här medlemmen? Aldrig sig själv: en admin som tar bort
 * sin egen roll, spärrar eller raderar sig själv kan låsa ute alla admins.
 * better-auth stoppar själv spärr och radering av sig själv, men inte setRole.
 */
export function canManageMember(adminId: string, memberId: string): boolean {
  return adminId !== memberId;
}

/** Antal sidor för `total` medlemmar – alltid minst en (en tom lista). */
export function pageCount(total: number, perPage = MEMBERS_PER_PAGE): number {
  return Math.max(1, Math.ceil(total / perPage));
}

/**
 * Sidan som faktiskt visas: en sida efter den sista (t.ex. efter en radering
 * eller en gammal länk) blir den sista sidan.
 */
export function clampPage(page: number, total: number): number {
  return Math.min(Math.max(1, page), pageCount(total));
}

/** Hur många medlemmar som hoppas över före `page` (som börjar på 1). */
export function pageOffset(page: number, perPage = MEMBERS_PER_PAGE): number {
  return (page - 1) * perPage;
}
