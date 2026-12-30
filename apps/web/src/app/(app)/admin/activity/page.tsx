"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { AuditLogEntry } from "@mahatha/types";
import { ErrorState } from "@/components/ui/ErrorState";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { Toolbar } from "@/components/layout/Toolbar";
import { ListPageLayout } from "@/components/templates";
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable";
import { Pagination } from "@/components/tables/Pagination";
import { RequirePermission } from "@/features/auth/components";
import * as userService from "@/services/api/users";
import { ExportButton } from "@/components/excel";
import { activityColumns } from "@/lib/excel/columns";
import { downloadExcel, fetchAll } from "@/lib/excel/workbook";

const PAGE_SIZE = 30;
const ALL = "all";

const formatDateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

const columns: DataTableColumn<AuditLogEntry>[] = [
  { id: "when", header: "When", cell: (row) => formatDateTime.format(new Date(row.createdAt)) },
  { id: "who", header: "Who", cell: (row) => row.userName },
  { id: "what", header: "What", cell: (row) => row.summary },
  {
    id: "changes",
    header: "Changes",
    cell: (row) => {
      const changes = Object.entries(row.changes ?? {});
      if (changes.length === 0) return "—";
      return (
        <ul className="space-y-1 text-xs text-muted-foreground">
          {changes.map(([field, { from, to }]) => (
            <li key={field}>
              <span className="font-medium text-foreground">{field}</span>: {String(from ?? "—")} →{" "}
              {String(to ?? "—")}
            </li>
          ))}
        </ul>
      );
    },
  },
];

function ActivityView() {
  const [page, setPage] = useState(1);
  const [userId, setUserId] = useState(ALL);
  const { data: users = [] } = useQuery({ queryKey: ["users"], queryFn: userService.listUsers });
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["activity", { page, userId }],
    queryFn: () => userService.listActivity({ page, pageSize: PAGE_SIZE, userId: userId === ALL ? undefined : userId }),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  return (
    <ListPageLayout
      title="Activity log"
      description="Who changed what, newest first."
      actions={
        <ExportButton
          onExport={async () =>
            downloadExcel(
              "activity-log",
              activityColumns,
              await fetchAll((params) => userService.listActivity({ ...params, userId: userId === ALL ? undefined : userId })),
            )
          }
        />
      }
      toolbar={
        <Toolbar>
          <div className="w-56">
            <Select
              value={userId}
              onValueChange={(value) => {
                setUserId(value);
                setPage(1);
              }}
            >
              <SelectTrigger aria-label="Filter by user">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All users</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Toolbar>
      }
    >
      {error ? (
        <ErrorState description="Could not load the activity log." onRetry={() => refetch()} />
      ) : (
        <div className="flex flex-col gap-4">
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            rowKey={(row) => row.id}
            loading={isLoading}
            emptyTitle="Nothing recorded yet."
          />
          {data ? <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} /> : null}
        </div>
      )}
    </ListPageLayout>
  );
}

export default function ActivityPage() {
  return (
    <RequirePermission permission="activity:view">
      <ActivityView />
    </RequirePermission>
  );
}
