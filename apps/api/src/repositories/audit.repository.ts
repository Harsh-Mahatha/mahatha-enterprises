import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma";

type Client = PrismaClient | Prisma.TransactionClient;

export function createAuditLog(data: Prisma.AuditLogUncheckedCreateInput, client: Client = prisma) {
  return client.auditLog.create({ data });
}

export function findAuditLogs(params: { userId?: string; skip: number; take: number }, client: Client = prisma) {
  const where: Prisma.AuditLogWhereInput = params.userId ? { userId: params.userId } : {};

  return Promise.all([
    client.auditLog.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "asc" }], skip: params.skip, take: params.take }),
    client.auditLog.count({ where }),
  ]);
}

export function createAuditLogs(data: Prisma.AuditLogCreateManyInput[], client: Client = prisma) {
  return client.auditLog.createMany({ data });
}
