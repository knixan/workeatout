import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Dumbbell,
  House,
  Shield,
  ShoppingCart,
  Utensils,
  type LucideIcon,
} from "lucide-react";

import { ROUTES } from "@/lib/routes";

export type NavLink = {
  href: string;
  label: string;
  /** Kortare text i mobilens ikonrad, där det är trångt. */
  shortLabel?: string;
  icon: LucideIcon;
};

/** Utloggad: startsidans avsnitt, träningen och recepten (som i v1). */
export const PUBLIC_LINKS: NavLink[] = [
  { href: ROUTES.home, label: "Hem", icon: House },
  { href: ROUTES.meals, label: "Måltider", icon: Utensils },
  {
    href: ROUTES.trainingPrograms,
    label: "Träningsprogram",
    shortLabel: "Program",
    icon: ClipboardList,
  },
  { href: ROUTES.training, label: "Träning", icon: Dumbbell },
  { href: ROUTES.recipes, label: "Recept", icon: BookOpen },
];

/** Inloggad: det man gör i appen varje vecka. Loggan leder till startsidan. */
export const MEMBER_LINKS: NavLink[] = [
  { href: ROUTES.week, label: "Min vecka", icon: CalendarDays },
  { href: ROUTES.recipes, label: "Recept", icon: BookOpen },
  {
    href: ROUTES.shoppingList,
    label: "Inköpslista",
    shortLabel: "Handla",
    icon: ShoppingCart,
  },
  { href: ROUTES.training, label: "Träning", icon: Dumbbell },
];

/**
 * Admin, sist i menyn för admins. Bara en genväg – skyddet sitter i varje
 * adminsida och action (requireAdmin). Markeras på alla sidor under /admin.
 */
export const ADMIN_LINK: NavLink = {
  href: ROUTES.admin,
  label: "Admin",
  icon: Shield,
};
