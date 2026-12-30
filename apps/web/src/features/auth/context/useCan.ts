import { hasPermission, type Permission } from "@mahatha/config";
import { useAuth } from "./AuthProvider";

/** Hides what a role can't use. The API enforces the same rules. */
export function useCan() {
  const { user } = useAuth();
  return (permission: Permission) => user !== null && hasPermission(user.role, permission);
}
