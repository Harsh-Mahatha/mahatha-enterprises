import type { ReactNode } from "react";
import { RequirePermission } from "@/features/auth/components";

export default function StockAdjustmentLayout({ children }: { children: ReactNode }) {
  return <RequirePermission permission="stock:adjust">{children}</RequirePermission>;
}
