import type { Prisma, PrismaClient, StockMovementType } from "@prisma/client";
import { prisma } from "../config/prisma";

type Client = PrismaClient | Prisma.TransactionClient;

export type StockMovementWriteData = {
  productId: string;
  type: StockMovementType;
  quantity: number;
  balanceAfter: number;
  date: Date;
  invoiceId?: string;
  reason?: string;
  notes?: string;
  createdById: string;
};

export function createStockMovement(data: StockMovementWriteData, client: Client = prisma) {
  return client.stockMovement.create({ data });
}

export function findStockMovements(
  params: { productId?: string; dateFrom?: Date; dateTo?: Date; skip: number; take: number },
  client: Client = prisma,
) {
  const where: Prisma.StockMovementWhereInput = {
    ...(params.productId ? { productId: params.productId } : {}),
    ...(params.dateFrom || params.dateTo
      ? {
          date: {
            ...(params.dateFrom ? { gte: params.dateFrom } : {}),
            ...(params.dateTo ? { lte: params.dateTo } : {}),
          },
        }
      : {}),
  };

  return Promise.all([
    client.stockMovement.findMany({
      where,
      orderBy: [{ date: "desc" }, { id: "asc" }],
      skip: params.skip,
      take: params.take,
      include: { product: true, createdBy: { select: { id: true, name: true } } },
    }),
    client.stockMovement.count({ where }),
  ]);
}
