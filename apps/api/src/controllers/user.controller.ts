import type { Request, Response } from "express";
import type { CreateUserInput, ListAuditLogsQuery, ResetPasswordInput, UpdateUserInput } from "@mahatha/validation";
import * as auditService from "../services/audit.service";
import * as userService from "../services/user.service";

type IdParams = { id: string };

export async function listUsers(_req: Request, res: Response) {
  res.json({ success: true, data: await userService.listUsers() });
}

export async function createUser(req: Request, res: Response) {
  const user = await userService.createUser(req.body as CreateUserInput, req.user!);
  res.status(201).json({ success: true, data: user });
}

export async function updateUser(req: Request<IdParams>, res: Response) {
  const user = await userService.updateUser(req.params.id, req.body as UpdateUserInput, req.user!);
  res.json({ success: true, data: user });
}

export async function resetPassword(req: Request<IdParams>, res: Response) {
  await userService.resetPassword(req.params.id, req.body as ResetPasswordInput, req.user!);
  res.json({ success: true, data: null });
}

export async function listActivity(_req: Request, res: Response) {
  res.json({ success: true, data: await auditService.listAuditLogs(res.locals.query as ListAuditLogsQuery) });
}
