import {
  BookOpen,
  Carrot,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from "lucide-react";

import { ROUTES } from "@/lib/routes";

export type AdminLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Markeras bara på sin egen sida, inte på undersidorna (isActiveLink). */
  exact?: boolean;
};

/** Adminmenyn. Länkarna visas bara för admins – skyddet sitter i varje sida. */
export const ADMIN_LINKS: AdminLink[] = [
  { href: ROUTES.admin, label: "Översikt", icon: LayoutDashboard, exact: true },
  { href: ROUTES.adminRecipes, label: "Recept", icon: BookOpen },
  { href: ROUTES.adminIngredients, label: "Ingredienser", icon: Carrot },
  { href: ROUTES.adminMembers, label: "Medlemmar", icon: Users },
];
