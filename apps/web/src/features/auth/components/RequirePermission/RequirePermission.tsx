"use client";

import type { ReactNode } from "react";
import type { Permission } from "@mahatha/config";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth, useCan } from "@/features/auth/context";

export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { isLoading } = useAuth();
  const can = useCan();

  if (isLoading) {
    return <Skeleton className="h-40 w-full" />;
  }

  if (!can(permission)) {
    return <EmptyState title="No access" description="Your role doesn't allow this. Ask an Admin if you need it." />;
  }

  return children;
}
