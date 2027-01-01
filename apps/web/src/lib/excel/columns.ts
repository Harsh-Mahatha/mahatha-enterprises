import { getInvoiceOutstanding } from "@mahatha/calculations";
import { ROLE_LABELS } from "@mahatha/config";
import type {
  AuditLogEntry,
  Customer,
  CustomerLedgerEntry,
  Invoice,
  ManagedUser,
  OutstandingReportItem,
  Payment,
  Product,
  StockMovement,
  StockReportItem,
} from "@mahatha/types";
import { calendarDate, localDateTime, type ExcelColumn } from "./workbook";

// The customer and product headers that an import reads must match the ones in
// import-fields.ts, so that an exported file can be imported again.

const yesNo = (value: boolean) => (value ? "Yes" : "No");

export const customerColumns: ExcelColumn<Customer>[] = [
  { header: "Name", value: (row) => row.name, width: 28 },
  { header: "Phone", value: (row) => row.phone },
  { header: "Email", value: (row) => row.email, width: 28 },
  { header: "Address", value: (row) => row.address, width: 40 },
  { header: "Opening balance", value: (row) => Number(row.openingBalance) },
  { header: "Active", value: (row) => yesNo(row.active), width: 10 },
  { header: "Created at", value: (row) => localDateTime(row.createdAt) },
  { header: "Updated at", value: (row) => localDateTime(row.updatedAt) },
];

export const productColumns: ExcelColumn<Product>[] = [
  { header: "SKU", value: (row) => row.sku },
  { header: "Name", value: (row) => row.name, width: 32 },
  { header: "Unit", value: (row) => row.unit, width: 12 },
  { header: "MRP", value: (row) => Number(row.mrp) },
  { header: "Selling price", value: (row) => Number(row.sellingPrice) },
  { header: "Min stock level", value: (row) => row.minStockLevel },
  { header: "Current stock", value: (row) => Number(row.currentStock) },
  { header: "Active", value: (row) => yesNo(row.active), width: 10 },
  { header: "Created at", value: (row) => localDateTime(row.createdAt) },
  { header: "Updated at", value: (row) => localDateTime(row.updatedAt) },
];

export const invoiceColumns: ExcelColumn<Invoice>[] = [
  { header: "Invoice number", value: (row) => row.invoiceNumber },
  { header: "Date", value: (row) => calendarDate(row.date) },
  { header: "Customer", value: (row) => row.customer?.name, width: 28 },
  { header: "Customer phone", value: (row) => row.customer?.phone },
  { header: "Subtotal", value: (row) => Number(row.subtotal) },
  { header: "Discount", value: (row) => Number(row.discountTotal) },
  { header: "Total", value: (row) => Number(row.total) },
  { header: "Amount paid", value: (row) => Number(row.amountPaid) },
  { header: "Outstanding", value: (row) => Number(getInvoiceOutstanding(row)) },
  { header: "Status", value: (row) => row.status, width: 10 },
  { header: "Notes", value: (row) => row.notes, width: 40 },
  { header: "Created by", value: (row) => row.createdBy?.name },
  { header: "Created at", value: (row) => localDateTime(row.createdAt) },
];

export const paymentColumns: ExcelColumn<Payment>[] = [
  { header: "Date", value: (row) => calendarDate(row.date) },
  { header: "Customer", value: (row) => row.customer?.name, width: 28 },
  { header: "Amount", value: (row) => Number(row.amount) },
  { header: "Mode", value: (row) => row.mode, width: 10 },
  { header: "Reference", value: (row) => row.reference },
  { header: "Notes", value: (row) => row.notes, width: 40 },
  { header: "Recorded by", value: (row) => row.createdBy?.name },
  { header: "Created at", value: (row) => localDateTime(row.createdAt) },
];

export const stockMovementColumns: ExcelColumn<StockMovement>[] = [
  { header: "Date", value: (row) => calendarDate(row.date) },
  { header: "Product", value: (row) => row.product?.name, width: 32 },
  { header: "SKU", value: (row) => row.product?.sku },
  { header: "Type", value: (row) => row.type },
  { header: "Quantity", value: (row) => Number(row.quantity) },
  { header: "Balance after", value: (row) => Number(row.balanceAfter) },
  { header: "Reason", value: (row) => row.reason, width: 28 },
  { header: "Notes", value: (row) => row.notes, width: 40 },
  { header: "By", value: (row) => row.createdBy?.name },
  { header: "Created at", value: (row) => localDateTime(row.createdAt) },
];

export const ledgerColumns: ExcelColumn<CustomerLedgerEntry>[] = [
  { header: "Date", value: (row) => calendarDate(row.date) },
  { header: "Type", value: (row) => row.type },
  { header: "Notes", value: (row) => row.notes, width: 40 },
  { header: "Amount", value: (row) => Number(row.amount) },
  { header: "Running balance", value: (row) => Number(row.balanceAfter) },
];

export const userColumns: ExcelColumn<ManagedUser>[] = [
  { header: "Name", value: (row) => row.name, width: 28 },
  { header: "Username", value: (row) => row.username },
  { header: "Role", value: (row) => (row.isSuperAdmin ? "Super admin" : ROLE_LABELS[row.role]) },
  { header: "Active", value: (row) => yesNo(row.active), width: 10 },
  { header: "Created at", value: (row) => localDateTime(row.createdAt) },
];

export const activityColumns: ExcelColumn<AuditLogEntry>[] = [
  { header: "When", value: (row) => localDateTime(row.createdAt) },
  { header: "Who", value: (row) => row.userName },
  { header: "Action", value: (row) => row.action },
  { header: "What", value: (row) => row.summary, width: 60 },
  {
    header: "Changes",
    width: 60,
    value: (row) =>
      Object.entries(row.changes ?? {})
        .map(([field, { from, to }]) => `${field}: ${from ?? "Not set"} → ${to ?? "Not set"}`)
        .join("; "),
  },
];

export const stockReportColumns: ExcelColumn<StockReportItem>[] = [
  { header: "Product", value: (row) => row.name, width: 32 },
  { header: "SKU", value: (row) => row.sku },
  { header: "Unit", value: (row) => row.unit, width: 12 },
  { header: "Current stock", value: (row) => Number(row.currentStock) },
  { header: "Min stock level", value: (row) => row.minStockLevel },
  { header: "Status", value: (row) => (row.lowStock ? "Low stock" : "In stock") },
];

export const outstandingColumns: ExcelColumn<OutstandingReportItem>[] = [
  { header: "Customer", value: (row) => row.customerName, width: 32 },
  { header: "Outstanding", value: (row) => Number(row.outstanding) },
];
