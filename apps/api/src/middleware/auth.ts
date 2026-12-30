import type { NextFunction, Request, Response } from "express";
import type { AuthUser } from "@mahatha/types";
import { hasPermission, SESSION_COOKIE_NAME, type Permission } from "@mahatha/config";
import { getSessionUser } from "../services/auth.service";
import { AppError } from "./error-handler";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
      sessionToken?: string;
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token: string | undefined = req.cookies?.[SESSION_COOKIE_NAME];
  const user = token ? await getSessionUser(token) : null;

  if (!token || !user) {
    next(new AppError("Authentication required.", 401, "UNAUTHENTICATED"));
    return;
  }

  req.user = user;
  req.sessionToken = token;
  next();
}

/** Goes after requireAuth. */
export function requirePermission(permission: Permission) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !hasPermission(req.user.role, permission)) {
      next(new AppError("You don't have permission to do that.", 403, "FORBIDDEN"));
      return;
    }
    next();
  };
}
