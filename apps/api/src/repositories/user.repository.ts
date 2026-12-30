import type { Prisma, PrismaClient, Role } from "@prisma/client";
import { prisma } from "../config/prisma";

type Client = PrismaClient | Prisma.TransactionClient;

// What may leave the API — never the password hash.
const publicFields = {
  id: true,
  name: true,
  username: true,
  role: true,
  active: true,
  isSuperAdmin: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export function findUserByLogin(login: string) {
  return prisma.user.findFirst({
    where: { OR: [{ username: login }, { email: { equals: login, mode: "insensitive" } }] },
  });
}

export function findUserById(id: string, client: Client = prisma) {
  return client.user.findUnique({ where: { id } });
}

export function findUsers(client: Client = prisma) {
  return client.user.findMany({ select: publicFields, orderBy: { name: "asc" } });
}

export function createUser(
  data: { name: string; username: string; role: Role; passwordHash: string },
  client: Client = prisma,
) {
  return client.user.create({ data, select: publicFields });
}

export function updateUser(
  id: string,
  data: { name: string; username: string; role: Role; active: boolean },
  client: Client = prisma,
) {
  return client.user.update({ where: { id }, data, select: publicFields });
}

export function updateUserPassword(id: string, passwordHash: string, client: Client = prisma) {
  return client.user.update({ where: { id }, data: { passwordHash }, select: publicFields });
}
