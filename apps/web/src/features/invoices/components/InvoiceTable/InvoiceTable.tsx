"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Invoice, InvoiceStatus } from "@mahatha/types";
import { Badge } from "@/components/ui/Badge";
import { CurrencyDisplay } from "@/components/ui/CurrencyDisplay";
import { DateDisplay } from "@/components/ui/DateDisplay";
import { DataTable, type DataTableColumn } from "@/components/tables/DataTable";

export type InvoiceTableProps = {
  invoices: Invoice[];
  loading?: boolean;
};

const statusVariant: Record<InvoiceStatus, "success" | "warning" | "error"> = {
  PAID: "success",
  PARTIAL: "warning",
  UNPAID: "error",
};

function PaymentStatus({ status }: { status: InvoiceStatus }) {
  return <Badge variant={statusVariant[status]}>{status[0] + status.slice(1).toLowerCase()}</Badge>;
}

const columns: DataTableColumn<Invoice>[] = [
  { id: "invoiceNumber", header: "Invoice", cell: (row) => row.invoiceNumber },
  { id: "customer", header: "Customer", cell: (row) => row.customer?.name ?? "N/A" },
  { id: "date", header: "Date", cell: (row) => <DateDisplay value={row.date} /> },
  {
    id: "total",
    header: "Total",
    cell: (row) => <CurrencyDisplay value={Number(row.total)} />,
    className: "text-right font-semibold",
  },
  { id: "createdBy", header: "Created by", cell: (row) => row.createdBy?.name ?? "N/A" },
  {
    id: "status",
    header: "Status",
    cell: (row) => <PaymentStatus status={row.status} />,
  },
];

export function InvoiceTable({ invoices, loading }: InvoiceTableProps) {
  const router = useRouter();

  const hasRows = !loading && invoices.length > 0;

  return (
    <div className="@container">
      {hasRows && (
        <ul className="divide-y rounded-lg border bg-card @4xl:hidden">
          {invoices.map((invoice) => (
            <li key={invoice.id}>
              <Link
                href={`/invoices/${invoice.id}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 text-sm hover:bg-muted"
              >
                <span className="truncate font-semibold">{invoice.customer?.name ?? "Unknown customer"}</span>
                <CurrencyDisplay className="text-right font-bold" value={Number(invoice.total)} />
                <span className="truncate text-xs text-muted-foreground">{invoice.invoiceNumber}</span>
                <span className="row-span-2 justify-self-end"><PaymentStatus status={invoice.status} /></span>
                <span className="truncate text-xs text-muted-foreground">
                  <DateDisplay value={invoice.date} />
                  {invoice.createdBy && ` · ${invoice.createdBy.name}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className={hasRows ? "hidden @4xl:block" : undefined}>
        <DataTable
          columns={columns}
          data={invoices}
          rowKey={(row) => row.id}
          loading={loading}
          emptyTitle="No invoices found"
          onRowClick={(row) => router.push(`/invoices/${row.id}`)}
        />
      </div>
    </div>
  );
}
