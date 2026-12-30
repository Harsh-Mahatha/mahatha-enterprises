export type AuditChanges = Record<string, { from: unknown; to: unknown }>;

export type AuditLogEntry = {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  changes: AuditChanges | null;
  createdAt: string;
};
