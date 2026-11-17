import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Dumbbell,
  NotebookPen,
  House,
  Newspaper,
  Settings,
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
  /**
   * Bara på stor skärm (`desktop`) eller bara i mobilens ikonrad (`mobile`).
   * Utelämnad: båda. Ikonraden har plats för högst sex – med sex behöver
   * långa etiketter en shortLabel.
   */
  show?: "desktop" | "mobile";
};

/** Utloggad: startsidans avsnitt, träningen och recepten (som i v1). */
export const PUBLIC_LINKS: NavLink[] = [
  { href: ROUTES.home, label: "Hem", icon: House },
  { href: ROUTES.meals, label: "Måltider", icon: Utensils },
  // Startsidans avsnitt heter Träning och sidan /traning Träningsprogram.
  { href: ROUTES.trainingPrograms, label: "Träning", icon: Dumbbell },
  {
    href: ROUTES.training,
    label: "Träningsprogram",
    shortLabel: "Program",
    icon: ClipboardList,
  },
  { href: ROUTES.recipes, label: "Recept", icon: BookOpen },
  // Inte i mobilens ikonrad, där det är trångt. Artiklarna nås från startsidan.
  {
    href: ROUTES.articles,
    label: "Artiklar",
    icon: Newspaper,
    show: "desktop",
  },
];

/** Inloggad: det man gör i appen varje vecka. Loggan leder till startsidan. */
export const MEMBER_LINKS: NavLink[] = [
  {
    href: ROUTES.week,
    label: "Min vecka",
    shortLabel: "Vecka",
    icon: CalendarDays,
  },
  { href: ROUTES.recipes, label: "Recept", icon: BookOpen },
  {
    href: ROUTES.diary,
    label: "Matdagbok",
    shortLabel: "Dagbok",
    icon: NotebookPen,
  },
  {
    href: ROUTES.shoppingList,
    label: "Inköpslista",
    shortLabel: "Handla",
    icon: ShoppingCart,
  },
  {
    href: ROUTES.training,
    label: "Träningsprogram",
    shortLabel: "Program",
    icon: Dumbbell,
  },
  // På stor skärm ligger Mitt konto i headern (AccountLink), med namnet.
  {
    href: ROUTES.account,
    label: "Mitt konto",
    shortLabel: "Konto",
    icon: Settings,
    show: "mobile",
  },
];
