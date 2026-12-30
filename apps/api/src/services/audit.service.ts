import type { Prisma } from "@prisma/client";
import type { AuditChanges, AuthUser } from "@mahatha/types";
import type { ListAuditLogsQuery } from "@mahatha/validation";
import * as auditRepository from "../repositories/audit.repository";

export type AuditEntry = {
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  changes?: AuditChanges;
};

/** Pass the transaction client so the log can't diverge from the change. */
export function recordAudit(actor: AuthUser, entry: AuditEntry, tx: Prisma.TransactionClient) {
  return auditRepository.createAuditLog(
    {
      userId: actor.id,
      userName: actor.name,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      summary: entry.summary,
      changes: entry.changes as Prisma.InputJsonValue | undefined,
    },
    tx,
  );
}

// Decimals and dates compare by value once reduced to plain JSON strings.
function normalize(value: unknown): string | number | boolean | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "string") return value;
  return String(value);
}

/** The listed fields that differ between two records, as old and new values. */
export function diffFields<T extends object>(before: T, after: T, fields: (keyof T & string)[]): AuditChanges {
  const changes: AuditChanges = {};
  for (const field of fields) {
    const from = normalize(before[field]);
    const to = normalize(after[field]);
    if (from !== to) {
      changes[field] = { from, to };
    }
  }
  return changes;
}

export async function listAuditLogs(query: ListAuditLogsQuery) {
  const [items, totalItems] = await auditRepository.findAuditLogs({
    userId: query.userId,
    skip: (query.page - 1) * query.pageSize,
    take: query.pageSize,
  });

  return {
    items,
    meta: {
      page: query.page,
      pageSize: query.pageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / query.pageSize)),
    },
  };
}
