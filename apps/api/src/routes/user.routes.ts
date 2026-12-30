import { Router } from "express";
import { createUserSchema, idParamSchema, resetPasswordSchema, updateUserSchema } from "@mahatha/validation";
import * as userController from "../controllers/user.controller";
import { requireAuth, requirePermission } from "../middleware/auth";
import { validateBody, validateParams } from "../middleware/validate";

export const userRouter = Router();

userRouter.use(requireAuth, requirePermission("users:manage"));

userRouter.get("/", userController.listUsers);
userRouter.post("/", validateBody(createUserSchema), userController.createUser);
userRouter.patch("/:id", validateParams(idParamSchema), validateBody(updateUserSchema), userController.updateUser);
userRouter.post(
  "/:id/password",
  validateParams(idParamSchema),
  validateBody(resetPasswordSchema),
  userController.resetPassword,
);
