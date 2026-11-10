// Vilken länk i menyn som är markerad (aria-current="page").

/**
 * Är länken sidan man står på? `/recept` gäller även `/recept/gront-te`.
 * Länkar till ett avsnitt (`/#maltider`) markeras aldrig – de pekar in på
 * startsidan, och där är "Hem" markerad.
 */
export function isActiveLink(pathname: string, href: string): boolean {
  if (href.includes("#")) {
    return false;
  }
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
