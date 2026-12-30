import type { ReactNode } from "react";
import { RequirePermission } from "@/features/auth/components";

export default function ReportsLayout({ children }: { children: ReactNode }) {
  return <RequirePermission permission="reports:view">{children}</RequirePermission>;
}
