import { Router } from "express";
import { updateCompanySettingsSchema } from "@mahatha/validation";
import * as companySettingsController from "../controllers/company-settings.controller";
import { requireAuth, requirePermission } from "../middleware/auth";
import { validateBody } from "../middleware/validate";

export const settingsRouter = Router();

settingsRouter.get("/", requireAuth, companySettingsController.getSettings);
settingsRouter.patch(
  "/",
  requireAuth,
  requirePermission("settings:edit"),
  validateBody(updateCompanySettingsSchema),
  companySettingsController.updateSettings,
);
