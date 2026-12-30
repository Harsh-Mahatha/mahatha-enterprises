import { z } from "zod";
import { passwordSchema, usernameSchema } from "./auth";
import { paginationQuerySchema } from "./pagination";

export const roleSchema = z.enum(["ADMIN", "MANAGER", "STAFF"]);

const nameSchema = z.string().trim().min(1, "Name is required.").max(100);

export const createUserSchema = z.object({
  name: nameSchema,
  username: usernameSchema,
  role: roleSchema,
  password: passwordSchema,
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  name: nameSchema,
  username: usernameSchema,
  role: roleSchema,
  active: z.boolean(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const resetPasswordSchema = z.object({
  password: passwordSchema,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const listAuditLogsQuerySchema = paginationQuerySchema.extend({
  userId: z.string().uuid().optional(),
});
export type ListAuditLogsQuery = z.infer<typeof listAuditLogsQuerySchema>;
