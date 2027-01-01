"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlusIcon as Plus } from "@solar-icons/react/linear/plus";
import { ROLE_LABELS } from "@mahatha/config";
import type { ManagedUser, Role } from "@mahatha/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { ListPageLayout } from "@/components/templates";
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable";
import { RequirePermission } from "@/features/auth/components";
import { useAuth } from "@/features/auth/context";
import { ResetPasswordModal, UserFormModal } from "@/features/users";
import * as userService from "@/services/api/users";
import { ExportButton } from "@/components/excel";
import { userColumns } from "@/lib/excel/columns";
import { downloadExcel } from "@/lib/excel/workbook";

type Dialog = { type: "create" } | { type: "edit" | "password"; user: ManagedUser } | null;

function UsersView() {
  const { user: me } = useAuth();
  const [dialog, setDialog] = useState<Dialog>(null);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["users"], queryFn: userService.listUsers });

  const assignableRoles: Role[] = me?.isSuperAdmin ? ["ADMIN", "MANAGER", "STAFF"] : ["MANAGER", "STAFF"];

  const columns: DataTableColumn<ManagedUser>[] = [
    { id: "name", header: "Name", cell: (row) => row.name },
    { id: "username", header: "Username", cell: (row) => row.username },
    {
      id: "role",
      header: "Role",
      cell: (row) => <Badge variant="outline">{row.isSuperAdmin ? "Super admin" : ROLE_LABELS[row.role]}</Badge>,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <Badge variant={row.active ? "success" : "error"}>{row.active ? "Active" : "Inactive"}</Badge>,
    },
    {
      id: "actions",
      header: "",
      className: "text-right",
      cell: (row) =>
        me?.isSuperAdmin || row.role !== "ADMIN" ? (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setDialog({ type: "edit", user: row })}>
              Edit
            </Button>
            {row.id !== me?.id ? (
              <Button variant="outline" size="sm" onClick={() => setDialog({ type: "password", user: row })}>
                Reset password
              </Button>
            ) : null}
          </div>
        ) : null,
    },
  ];

  return (
    <ListPageLayout
      title="Users"
      description="Who can sign in, and what they can do."
      actions={
        <>
          <ExportButton onExport={async () => downloadExcel("users", userColumns, await userService.listUsers())} />
          <Button onClick={() => setDialog({ type: "create" })}>
            <Plus />
            Add user
          </Button>
        </>
      }
    >
      {error ? (
        <ErrorState description="Could not load users." onRetry={() => refetch()} />
      ) : (
        <DataTable columns={columns} data={data ?? []} rowKey={(row) => row.id} loading={isLoading} />
      )}
      {dialog?.type === "create" ? (
        <UserFormModal assignableRoles={assignableRoles} onClose={() => setDialog(null)} />
      ) : null}
      {dialog?.type === "edit" ? (
        <UserFormModal user={dialog.user} assignableRoles={assignableRoles} onClose={() => setDialog(null)} />
      ) : null}
      {dialog?.type === "password" ? <ResetPasswordModal user={dialog.user} onClose={() => setDialog(null)} /> : null}
    </ListPageLayout>
  );
}

export default function UsersPage() {
  return (
    <RequirePermission permission="users:manage">
      <UsersView />
    </RequirePermission>
  );
}
