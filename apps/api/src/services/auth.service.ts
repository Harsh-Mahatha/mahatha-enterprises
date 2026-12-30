import type { AuthUser } from "@mahatha/types";
import { SESSION_DURATION_MS } from "@mahatha/config";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/error-handler";
import * as sessionRepository from "../repositories/session.repository";
import * as userRepository from "../repositories/user.repository";
import { hashPassword, verifyPassword } from "../utils/password";
import { generateSessionToken, hashSessionToken } from "../utils/tokens";
import { TtlCache } from "../utils/ttl-cache";
import { recordAudit } from "./audit.service";

// Every authenticated request looks up its session, so resolved sessions are
// cached briefly (keyed by token hash) to save a database query per request.
// Logout and password changes evict entries here directly; the short TTL
// bounds staleness if a session is removed any other way.
const SESSION_CACHE_TTL_MS = 60_000;
const sessionCache = new TtlCache<string, { user: AuthUser; expiresAt: Date }>(SESSION_CACHE_TTL_MS);

function toAuthUser(user: AuthUser): AuthUser {
  const { id, name, username, role, isSuperAdmin } = user;
  return { id, name, username, role, isSuperAdmin };
}

/** Signs a user out everywhere — after a role change, deactivation or password reset. */
export async function revokeUserSessions(userId: string): Promise<void> {
  sessionCache.deleteWhere((entry) => entry.user.id === userId);
  await sessionRepository.deleteSessionsForUser(userId);
}

// A precomputed hash so login takes the same time whether or not the email
// exists, avoiding user-enumeration via response timing.
let dummyHash: string | null = null;
async function getDummyHash(): Promise<string> {
  dummyHash ??= await hashPassword("dummy-password-for-timing-safety");
  return dummyHash;
}

export type LoginResult = {
  user: AuthUser;
  token: string;
  expiresAt: Date;
};

export async function login(username: string, password: string): Promise<LoginResult> {
  const user = await userRepository.findUserByLogin(username);

  if (!user) {
    await verifyPassword(password, await getDummyHash());
    throw new AppError("Invalid username or password.", 401, "INVALID_CREDENTIALS");
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);
  // Deactivated accounts get the same answer as a wrong password.
  if (!passwordValid || !user.active) {
    throw new AppError("Invalid username or password.", 401, "INVALID_CREDENTIALS");
  }

  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await sessionRepository.createSession(user.id, hashSessionToken(token), expiresAt);

  return {
    user: toAuthUser(user),
    token,
    expiresAt,
  };
}

export async function logout(token: string): Promise<void> {
  const tokenHash = hashSessionToken(token);
  sessionCache.delete(tokenHash);
  await sessionRepository.deleteSessionByTokenHash(tokenHash);
}

export async function getSessionUser(token: string): Promise<AuthUser | null> {
  const tokenHash = hashSessionToken(token);
  const cached = sessionCache.get(tokenHash);
  if (cached && cached.expiresAt >= new Date()) {
    return cached.user;
  }

  const session = await sessionRepository.findSessionByTokenHash(tokenHash);
  if (!session || session.expiresAt < new Date() || !session.user.active) {
    sessionCache.delete(tokenHash);
    return null;
  }
  const user = toAuthUser(session.user);
  sessionCache.set(tokenHash, { user, expiresAt: session.expiresAt });
  return user;
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
  currentToken: string,
): Promise<void> {
  const user = await userRepository.findUserById(userId);
  if (!user) {
    throw new AppError("User not found.", 404, "NOT_FOUND");
  }

  const currentPasswordValid = await verifyPassword(currentPassword, user.passwordHash);
  if (!currentPasswordValid) {
    throw new AppError("Current password is incorrect.", 400, "INVALID_CURRENT_PASSWORD");
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.$transaction(async (tx) => {
    await userRepository.updateUserPassword(userId, passwordHash, tx);
    await recordAudit(
      toAuthUser(user),
      { action: "user.password_change", entityType: "User", entityId: userId, summary: "Changed their own password" },
      tx,
    );
  });
  // Changing your password should not silently keep other devices signed in.
  const currentTokenHash = hashSessionToken(currentToken);
  sessionCache.deleteWhere((entry, tokenHash) => entry.user.id === userId && tokenHash !== currentTokenHash);
  await sessionRepository.deleteOtherSessionsForUser(userId, currentTokenHash);
}
