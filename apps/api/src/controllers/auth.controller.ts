import type { Request, Response } from "express";
import type { ApiResponse, AuthUser } from "@mahatha/types";
import type { ChangePasswordInput, LoginInput } from "@mahatha/validation";
import { SESSION_COOKIE_NAME } from "@mahatha/config";
import { env } from "../config/env";
import * as authService from "../services/auth.service";

function sessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax" as const,
    domain: env.cookieDomain,
    expires: expiresAt,
    path: "/",
  };
}

export async function login(req: Request, res: Response) {
  const { username, password } = req.body as LoginInput;
  const { user, token, expiresAt } = await authService.login(username, password);

  res.cookie(SESSION_COOKIE_NAME, token, sessionCookieOptions(expiresAt));

  const response: ApiResponse<{ user: AuthUser }> = { success: true, data: { user } };
  res.json(response);
}

export async function logout(req: Request, res: Response) {
  // Deliberately does not require requireAuth: a stale/expired cookie must
  // still be clearable, otherwise proxy.ts's presence-only check keeps
  // treating the browser as signed in and bounces it straight back out of
  // /login, looping forever.
  const token: string | undefined = req.cookies?.[SESSION_COOKIE_NAME];
  if (token) {
    await authService.logout(token);
  }
  res.clearCookie(SESSION_COOKIE_NAME, {
    domain: env.cookieDomain,
    path: "/",
    sameSite: "lax",
    secure: env.nodeEnv === "production",
    httpOnly: true,
  });

  const response: ApiResponse<null> = { success: true, data: null };
  res.json(response);
}

export function me(req: Request, res: Response) {
  const response: ApiResponse<{ user: AuthUser }> = { success: true, data: { user: req.user! } };
  res.json(response);
}

export async function changePassword(req: Request, res: Response) {
  const { currentPassword, newPassword } = req.body as ChangePasswordInput;
  await authService.changePassword(req.user!.id, currentPassword, newPassword, req.sessionToken!);

  const response: ApiResponse<null> = { success: true, data: null };
  res.json(response);
}
