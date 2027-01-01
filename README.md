# Mahatha Enterprises

In-house invoicing, customer ledger, sales, and stock management application.

## Features (V1)

- **Authentication** — username login and logout (server-side sessions, not JWT)
- **Roles and admin panel** — Admin, Manager and Staff, user management, activity log
- **Company settings** — business details used on invoices
- **Customers** — CRUD, deactivation, opening balances
- **Customer ledger** — opening balance, invoice, and payment entries with a running balance
- **Payments** — record full/partial payments, payment history
- **Products & inventory** — product CRUD, stock entry, stock adjustment, stock movement history, low-stock indicator
- **Sales invoices** — line items, multiple discount lines, partial/full payment at time of sale, atomic stock + ledger updates, printable invoice
- **Dashboard** — today's sales, outstanding, customer count, low stock, today's invoices, recent invoices
- **Reports** — sales (date/customer filterable), outstanding, stock, stock movements

## Tech stack

- **Frontend** — Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend** — Node.js, Express, TypeScript
- **Database** — PostgreSQL
- **ORM** — Prisma

## Repository structure

```text
mahatha-enterprises/
├── apps/
│   ├── web/          Next.js frontend
│   └── api/           Express backend
├── packages/
│   ├── types/          Shared TypeScript types
│   ├── validation/     Shared Zod validation schemas
│   ├── config/         Shared runtime constants (e.g. session cookie name)
│   └── calculations/   Canonical invoice/stock calculations (used by UI + API)
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── prisma.config.ts     Prisma 7 config (schema path, migrations, datasource)
└── package.json         Workspace root
```

This is an npm workspaces monorepo. Run workspace-scoped scripts with `npm run <script> -w <workspace>` (e.g. `npm run dev -w apps/api`).

## Environment variables

Copy `.env.example` to `.env` and fill in real values:

```bash
cp .env.example .env
```

| Variable | Used by | Description |
| --- | --- | --- |
| `DATABASE_URL` | apps/api, prisma | PostgreSQL connection string |
| `PORT` | apps/api | Port the Express server listens on (default `4000`) |
| `NODE_ENV` | apps/api | `development` / `production` |
| `WEB_ORIGIN` | apps/api | Frontend origin allowed by CORS |
| `COOKIE_DOMAIN` | apps/api | Parent domain for the production session cookie, for example `zittbooks.in` |
| `TRUST_PROXY` | apps/api | Number of trusted reverse proxies in front of the API |
| `NEXT_PUBLIC_API_URL` | apps/web | Base URL the frontend uses to call the API |

Never commit a real `.env` file.

For the Lightsail API and Vercel web deployment, follow [the deployment guide](docs/deployment.md).

## Database setup

Development uses a local Supabase database (needs Docker Desktop running).
Never point your development `.env` at production.

```bash
npm run db:start    # start local Supabase (Postgres on port 54322)
npm run db:migrate  # apply pending migrations
npm run db:seed     # sample data; deletes everything first, local only
npm run db:stop     # stop it when you're done
```

Use the `DATABASE_URL` from `.env.example`. Prisma 7 reads its schema location
and connection from `prisma.config.ts`.

## Migrations

Supabase owns the migrations (`supabase/migrations`). Prisma provides the client
and the schema definition (`prisma/schema.prisma`).

To change the schema, edit `schema.prisma`, then:

```bash
npm run db:migration:new -- add_something   # creates an empty SQL file
npm run db:diff -- -o supabase/migrations/<new file>.sql
npm run db:migrate                          # apply locally
npm run db:generate                         # regenerate the Prisma client
```

Run `db:diff` while the local database has every earlier migration applied, and
read the SQL before applying it.

`db:status` and `db:deploy` use the linked remote project (`npx supabase link`).

## Deploying roles and the activity log

1. Back up the production database.
2. Run `npm run db:deploy`. Then, with `DATABASE_URL` set to production for this
   command only, run `npm run admin:create`.
3. Deploy the API and web app. Sign in as the super admin and add your staff
   under **Users**.

Existing accounts become Admins, with the part of their email before `@` as the
username.

## Roles

| | Admin | Manager | Staff |
| --- | :-: | :-: | :-: |
| Stock entry, products, invoices, customers, payments | yes | yes | yes |
| Stock adjustment, activate/deactivate products | yes | yes | no |
| Dashboard sales and outstanding totals, reports | yes | yes | no |
| Company settings, users, activity log | yes | no | no |
| Change own password | yes | no | no |

Only the super admin manages Admin accounts. The permissions live in
`packages/config/src/permissions.ts`.

## Authentication

Sessions are opaque, random tokens stored server-side (`Session` table),
issued as an httpOnly `mahatha_session` cookie — not JWTs, so logout and
"invalidate other sessions on password change" are simple DB deletes rather
than needing a blocklist. `apps/web/src/proxy.ts` performs a cheap
cookie-presence check to redirect signed-out visitors to `/login`; the
Express `requireAuth` middleware is the actual authority on every API
request.

Sign in with a username (or the email of an older account). The seeded dev
super admin is `admin` / `password123`.

## Database commands

| Command | Purpose |
| --- | --- |
| `npm run db:generate` | Regenerate the Prisma client |
| `npm run db:migration:new -- <name>` | Create an empty migration file |
| `npm run db:diff` | Print the SQL from the local database to `schema.prisma` |
| `npm run db:migrate` | Apply pending migrations locally |
| `npm run db:status` | Compare local and remote migrations |
| `npm run db:deploy` | Push migrations to the linked remote project |
| `npm run db:seed` | Run the seed script |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:reset` | Recreate the local database, migrate, and seed |

## Development

```bash
npm install
npm run dev
```

`npm run dev` builds the shared packages once, then starts the Next.js frontend and the Express backend concurrently:

- Frontend — http://localhost:3000
- Backend — http://localhost:4000

## Build

```bash
npm run build
```

## Lint & typecheck

```bash
npm run lint
npm run typecheck
```
