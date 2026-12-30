import type { AuditLogEntry, ManagedUser, PaginatedData, Role } from "@mahatha/types";
import { apiRequest, buildQuery } from "./client";

export type UserInput = { name: string; username: string; role: Role };

export function listUsers() {
  return apiRequest<ManagedUser[]>("/api/users");
}

export function createUser(body: UserInput & { password: string }) {
  return apiRequest<ManagedUser>("/api/users", { method: "POST", body });
}

export function updateUser(id: string, body: UserInput & { active: boolean }) {
  return apiRequest<ManagedUser>(`/api/users/${id}`, { method: "PATCH", body });
}

export function resetPassword(id: string, password: string) {
  return apiRequest<null>(`/api/users/${id}/password`, { method: "POST", body: { password } });
}

export function listActivity(params: { page: number; pageSize: number; userId?: string }) {
  return apiRequest<PaginatedData<AuditLogEntry>>(`/api/activity${buildQuery(params)}`);
}
