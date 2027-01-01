# Zittbooks deployment

The intended production hosts are `https://zittbooks.in` for the web app and
`https://api.zittbooks.in` for the API. Deploy the API first. It can run before
the web app is published.

## 1. Prepare the database

Use a production PostgreSQL database that the Lightsail instance can reach.
Keep its connection string out of Git. Back up an existing database before
applying migrations. This project uses the SQL files in `supabase/migrations`.
If the production database is a linked Supabase project, apply them with
`npm run db:deploy` from a trusted machine. Do not run `db:seed` in production.
With `DATABASE_URL` pointing to production, run `npm run admin:create` after
the migrations if the super admin has not been created yet.

## 2. Prepare Lightsail

Create a Linux instance and attach a static IP. Point the `api` DNS record for
`zittbooks.in` at that IP. Open ports 80 and 443 in the Lightsail firewall.
Keep port 4000 closed to the internet. Install a supported Node.js release,
Nginx, and Git. Place the repository at `/opt/zittbooks` and run the API as a
dedicated, non-root user.

Create `/opt/zittbooks/.env` on the instance with restricted file permissions.
Use values appropriate to your database and proxy.

```dotenv
NODE_ENV=production
PORT=4000
DATABASE_URL="postgresql://..."
WEB_ORIGIN="https://zittbooks.in"
COOKIE_DOMAIN=zittbooks.in
TRUST_PROXY=1
```

`COOKIE_DOMAIN` lets the browser send the API's session cookie to the web
host, where the route guard checks it. Use the exact frontend origin for
`WEB_ORIGIN`, without a trailing slash. The API cookie is `Secure` in
production, so both hosts must use HTTPS. A `vercel.app` preview domain cannot
read a cookie scoped to `zittbooks.in`. Test authentication on the production
domain or use a separate preview environment.

Build from the repository root.

```bash
npm ci
npm run db:generate
npm run build:packages
npm run build -w apps/api
```

Run the compiled server with a service manager. For example, a systemd unit
can set `WorkingDirectory=/opt/zittbooks/apps/api`, load
`EnvironmentFile=/opt/zittbooks/.env`, and run
`/usr/bin/node /opt/zittbooks/apps/api/dist/server.js` as the dedicated user.
Confirm the Node path with `command -v node` before creating the unit. Enable
automatic restart and start the service.

Configure Nginx for `api.zittbooks.in` with a reverse proxy to
`http://127.0.0.1:4000`. Forward the original Host and client IP headers.
Set up a TLS certificate for `api.zittbooks.in`, redirect HTTP to HTTPS, and
configure certificate renewal. The API expects one trusted reverse proxy when
`TRUST_PROXY=1`.

Check `https://api.zittbooks.in/api/health`. It returns HTTP 200 with
`database: "connected"` when the service and database are available. It
returns HTTP 503 if the database is unavailable. Check the response headers
from an allowed frontend origin for `Access-Control-Allow-Origin` and
`Access-Control-Allow-Credentials` before connecting the web app.

## 3. Deploy the web app on Vercel

Import this repository as a monorepo project. Keep the shared `packages`
workspaces available to the build. Build the packages before building
`apps/web`, as the root `build` script does locally. Verify the selected root
directory and build command in Vercel's project settings. Add `zittbooks.in`
to the project and follow the DNS records Vercel provides.

Set this production environment variable **before** the Vercel build.

```dotenv
NEXT_PUBLIC_API_URL=https://api.zittbooks.in
```

Next.js includes `NEXT_PUBLIC_` values in browser code at build time. Redeploy
after changing this value. Publish the web app only after the API health check
passes. Then sign in at `https://zittbooks.in`, refresh a protected page, sign
out, and check that the browser returns to login. Also verify that a failed
session returns to login without a redirect loop.

The web app's default API URL is `http://localhost:4000`, which is intended
for local development only.
