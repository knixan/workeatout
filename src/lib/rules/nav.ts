// Vilken länk i menyn som är markerad (aria-current="page").

/**
 * Är länken sidan man står på? `/recept` gäller även `/recept/gront-te`.
 * Länkar till ett avsnitt (`/#maltider`) markeras aldrig – de pekar in på
 * startsidan, och där är "Hem" markerad.
 *
 * `exact` för en länk vars undersidor har egna länkar i samma meny – t.ex.
 * "Översikt" (/admin), som annars vore markerad även på /admin/recept.
 */
export function isActiveLink(
  pathname: string,
  href: string,
  { exact = false }: { exact?: boolean } = {},
): boolean {
  if (href.includes("#")) {
    return false;
  }
  if (href === "/" || exact) {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
