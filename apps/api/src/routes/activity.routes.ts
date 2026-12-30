import { Router } from "express";
import { listAuditLogsQuerySchema } from "@mahatha/validation";
import * as userController from "../controllers/user.controller";
import { requireAuth, requirePermission } from "../middleware/auth";
import { validateQuery } from "../middleware/validate";

export const activityRouter = Router();

activityRouter.get(
  "/",
  requireAuth,
  requirePermission("activity:view"),
  validateQuery(listAuditLogsQuerySchema),
  userController.listActivity,
);
