import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  Receipt,
  Wallet,
  BarChart3,
  Settings,
  UserCog,
  History,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@mahatha/config";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Hidden from roles without it. */
  permission?: Permission;
};

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Products", href: "/products", icon: Package },
  { label: "Inventory", href: "/inventory", icon: Boxes },
  { label: "Invoices", href: "/invoices", icon: Receipt },
  { label: "Payments", href: "/payments", icon: Wallet },
  { label: "Reports", href: "/reports", icon: BarChart3, permission: "reports:view" },
  { label: "Settings", href: "/settings", icon: Settings, permission: "settings:edit" },
  { label: "Users", href: "/admin/users", icon: UserCog, permission: "users:manage" },
  { label: "Activity log", href: "/admin/activity", icon: History, permission: "activity:view" },
];
