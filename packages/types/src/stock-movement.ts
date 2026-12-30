import type { Product } from "./product";

import type { UserRef } from "./auth";

export type StockMovementType = "STOCK_ENTRY" | "SALE" | "ADJUSTMENT";

export type StockMovement = {
  id: string;
  productId: string;
  product?: Product;
  type: StockMovementType;
  quantity: string;
  balanceAfter: string;
  invoiceId: string | null;
  reason: string | null;
  notes: string | null;
  date: string;
  createdBy?: UserRef | null;
  createdAt: string;
};
