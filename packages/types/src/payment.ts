import type { Customer } from "./customer";

import type { UserRef } from "./auth";

export type PaymentMode = "CASH" | "UPI" | "BANK" | "OTHER";

export type Payment = {
  id: string;
  customerId: string;
  customer?: Customer;
  invoiceId: string | null;
  amount: string;
  mode: PaymentMode;
  reference: string | null;
  notes: string | null;
  date: string;
  createdBy?: UserRef | null;
  createdAt: string;
  updatedAt: string;
};
