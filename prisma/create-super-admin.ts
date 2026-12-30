// Creates the super admin, or promotes an existing account to it. Safe to run
// on a database with real data: it touches that one user and nothing else.
import "dotenv/config";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { passwordSchema, usernameSchema } from "@mahatha/validation";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

let muted = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const readline = createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) });
const lines = readline[Symbol.asyncIterator]();

async function ask(question: string, { hidden = false } = {}) {
  process.stdout.write(question);
  muted = hidden;
  const { value = "" } = await lines.next();
  muted = false;
  if (hidden) process.stdout.write("\n");
  return value;
}

async function main() {
  console.log(`Database: ${new URL(process.env.DATABASE_URL ?? "").host}`);

  const username = usernameSchema.parse((await ask("Username [admin]: ")).trim() || "admin");
  const existing = await prisma.user.findUnique({ where: { username } });
  const current = await prisma.user.findFirst({ where: { isSuperAdmin: true } });
  if (current && current.username !== username) {
    throw new Error(`The super admin is already "${current.username}". Run this again with that username.`);
  }

  const name = (await ask(`Name [${existing?.name ?? "Admin"}]: `)).trim() || existing?.name || "Admin";
  const password = passwordSchema.parse(await ask("New password (at least 8 characters): ", { hidden: true }));
  if (password !== (await ask("Repeat password: ", { hidden: true }))) {
    throw new Error("The passwords don't match.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const data = { name, passwordHash, role: "ADMIN" as const, isSuperAdmin: true, active: true };

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.upsert({ where: { username }, create: { username, ...data }, update: data });
    await tx.session.deleteMany({ where: { userId: user.id } });
    await tx.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        action: "user.super_admin_setup",
        entityType: "User",
        entityId: user.id,
        summary: `${existing ? "Updated" : "Created"} super admin "${username}" from the command line`,
      },
    });
  });

  console.log(`Super admin "${username}" is ready.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    readline.close();
    await prisma.$disconnect();
  });
