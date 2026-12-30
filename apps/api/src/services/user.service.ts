import { ROLE_LABELS } from "@mahatha/config";
import type { AuthUser, Role } from "@mahatha/types";
import type { CreateUserInput, ResetPasswordInput, UpdateUserInput } from "@mahatha/validation";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/error-handler";
import * as userRepository from "../repositories/user.repository";
import { hashPassword } from "../utils/password";
import { diffFields, recordAudit } from "./audit.service";
import { revokeUserSessions } from "./auth.service";

export function listUsers() {
  return userRepository.findUsers();
}

// Admins manage Managers and Staff. Only the super admin touches Admin accounts.
function assertCanManage(actor: AuthUser, role: Role) {
  if (role === "ADMIN" && !actor.isSuperAdmin) {
    throw new AppError("Only the super admin can manage Admin accounts.", 403, "FORBIDDEN");
  }
}

async function getManagedUser(id: string, actor: AuthUser) {
  const user = await userRepository.findUserById(id);
  if (!user) {
    throw new AppError("User not found.", 404, "NOT_FOUND");
  }
  assertCanManage(actor, user.role);
  return user;
}

export async function createUser(input: CreateUserInput, actor: AuthUser) {
  assertCanManage(actor, input.role);
  const passwordHash = await hashPassword(input.password);

  return prisma.$transaction(async (tx) => {
    const user = await userRepository.createUser(
      { name: input.name, username: input.username, role: input.role, passwordHash },
      tx,
    );
    await recordAudit(
      actor,
      {
        action: "user.create",
        entityType: "User",
        entityId: user.id,
        summary: `Created ${ROLE_LABELS[user.role]} account "${user.username}"`,
      },
      tx,
    );
    return user;
  });
}

export async function updateUser(id: string, input: UpdateUserInput, actor: AuthUser) {
  const before = await getManagedUser(id, actor);
  assertCanManage(actor, input.role);

  if (before.isSuperAdmin && (input.role !== "ADMIN" || !input.active)) {
    throw new AppError("The super admin can't be demoted or deactivated.", 400, "SUPER_ADMIN_PROTECTED");
  }

  const user = await prisma.$transaction(async (tx) => {
    const updated = await userRepository.updateUser(id, input, tx);
    await recordAudit(
      actor,
      {
        action: "user.update",
        entityType: "User",
        entityId: id,
        summary: `Edited account "${before.username}"`,
        changes: diffFields(
          { name: before.name, username: before.username, role: before.role as Role, active: before.active },
          { name: updated.name, username: updated.username, role: updated.role as Role, active: updated.active },
          ["name", "username", "role", "active"],
        ),
      },
      tx,
    );
    return updated;
  });

  // Signed-in sessions carry the old name and role, so end them.
  await revokeUserSessions(id);
  return user;
}

export async function resetPassword(id: string, input: ResetPasswordInput, actor: AuthUser) {
  const target = await getManagedUser(id, actor);
  // Your own password goes through Change password, which asks for the current one.
  if (id === actor.id) {
    throw new AppError("Use Change password for your own account.", 400, "VALIDATION_ERROR");
  }
  const passwordHash = await hashPassword(input.password);

  await prisma.$transaction(async (tx) => {
    await userRepository.updateUserPassword(id, passwordHash, tx);
    await recordAudit(
      actor,
      {
        action: "user.password_reset",
        entityType: "User",
        entityId: id,
        summary: `Reset the password for "${target.username}"`,
      },
      tx,
    );
  });
  await revokeUserSessions(id);
}
