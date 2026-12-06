import type { LucideIcon } from "lucide-react";
import type { Role } from "@/generated/prisma/enums";
import {
  Boxes,
  CalendarDays,
  ClipboardCheck,
  Compass,
  LayoutDashboard,
  Map,
  Palette,
  Users,
} from "lucide-react";

export interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: readonly Role[];
}

const adminOnly: readonly Role[] = ["ADMIN"];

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
    roles: adminOnly,
  },
  {
    label: "Organizadores",
    href: "/organizers",
    icon: Users,
    roles: adminOnly,
  },
  {
    label: "Contas de organizadores",
    href: "/organizer-accounts",
    icon: Users,
    roles: adminOnly,
  },
  {
    label: "Aparência do site",
    href: "/appearance",
    icon: Palette,
    roles: adminOnly,
  },
  {
    label: "Roteiros",
    href: "/itineraries",
    icon: Map,
  },
  {
    label: "Guias",
    href: "/guides",
    icon: Compass,
  },
  {
    label: "Passeios",
    href: "/trips",
    icon: CalendarDays,
  },
  {
    label: "Revisões",
    href: "/reviews",
    icon: ClipboardCheck,
    roles: adminOnly,
  },
];

export function getNavigationItems(role: Role): NavigationItem[] {
  return navigationItems.filter(
    (item) => !item.roles || item.roles.includes(role),
  );
}
