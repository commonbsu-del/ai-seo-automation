import {
  LayoutDashboard,
  Bot,
  KeyRound,
  TrendingUp,
  Package,
  Swords,
  Lightbulb,
  ListTodo,
  FileCheck2,
  BarChart3,
  PlugZap,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  isAi?: boolean;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "SEO Manager",
    href: "/manager",
    icon: Bot,
    badge: "AI",
    isAi: true,
  },
  {
    title: "Keywords",
    href: "/keywords",
    icon: KeyRound,
  },
  {
    title: "Rankings",
    href: "/rankings",
    icon: TrendingUp,
  },
  {
    title: "Products",
    href: "/products",
    icon: Package,
  },
  {
    title: "Competitors",
    href: "/competitors",
    icon: Swords,
  },
  {
    title: "Opportunities",
    href: "/opportunities",
    icon: Lightbulb,
  },
  {
    title: "Tasks",
    href: "/tasks",
    icon: ListTodo,
  },
  {
    title: "Approvals",
    href: "/approvals",
    icon: FileCheck2,
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart3,
  },
];

export const SECONDARY_NAV_ITEMS: NavItem[] = [
  {
    title: "Integrations",
    href: "/integrations",
    icon: PlugZap,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
];
