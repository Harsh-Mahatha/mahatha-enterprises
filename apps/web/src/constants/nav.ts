import { Widget2Icon as LayoutDashboard } from "@solar-icons/react/linear/widget-2";
import { UsersGroupRoundedIcon as Users } from "@solar-icons/react/linear/users-group-rounded";
import { BoxIcon as Package } from "@solar-icons/react/linear/box";
import { BoxesIcon as Boxes } from "@solar-icons/react/linear/boxes";
import { BillListIcon as Receipt } from "@solar-icons/react/linear/bill-list";
import { WalletIcon as Wallet } from "@solar-icons/react/linear/wallet";
import { ChartSquareIcon as BarChart3 } from "@solar-icons/react/linear/chart-square";
import { SettingsIcon as Settings } from "@solar-icons/react/linear/settings";
import { UserCogIcon as UserCog } from "@solar-icons/react/linear/user-cog";
import { HistoryIcon as History } from "@solar-icons/react/linear/history";
import type { Icon } from "@solar-icons/react/lib/types";
import type { Permission } from "@mahatha/config";

export type NavItem = {
  label: string;
  href: string;
  icon: Icon;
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
