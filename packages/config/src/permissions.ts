import type { Role } from "@mahatha/types";

// The single source of truth for who may do what. The API enforces it; the web
// app uses the same map to hide what a role can't use. Anything not listed here
// (viewing, stock entry, products, invoices, customers, payments) is open to
// every signed-in user.
const PERMISSIONS = {
  "stock:adjust": ["ADMIN", "MANAGER"],
  "product:status": ["ADMIN", "MANAGER"],
  "dashboard:financials": ["ADMIN", "MANAGER"],
  "reports:view": ["ADMIN", "MANAGER"],
  "settings:edit": ["ADMIN"],
  "users:manage": ["ADMIN"],
  "activity:view": ["ADMIN"],
  // Manager and Staff passwords are set and reset by an Admin.
  "password:change": ["ADMIN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(role: Role, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly Role[]).includes(role);
}

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  STAFF: "Staff",
};
