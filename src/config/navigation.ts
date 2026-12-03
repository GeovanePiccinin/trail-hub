import type { LucideIcon } from "lucide-react";
import { Boxes, LayoutDashboard, Users } from "lucide-react";

export interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Itens de exemplo",
    href: "/example-items",
    icon: Boxes,
  },
  {
    label: "Organizadores",
    href: "/organizers",
    icon: Users,
  },
  {
    label: "Contas de organizadores",
    href: "/organizer-accounts",
    icon: Users,
  },
];
