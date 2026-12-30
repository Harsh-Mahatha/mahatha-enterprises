import type { Invoice } from "./invoice";

export type DashboardSummary = {
  /** Omitted for roles without the dashboard:financials permission. */
  todaysSales?: string;
  todaysInvoiceCount: number;
  outstanding?: string;
  totalCustomers: number;
  lowStockCount: number;
  recentInvoices: Invoice[];
};
