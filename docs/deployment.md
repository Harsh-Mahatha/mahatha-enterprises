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

Create an Ubuntu instance with an x86-64 CPU and attach a static IP. Point the
`api` DNS record for `zittbooks.in` at that IP. Open ports 80 and 443 in the
Lightsail firewall. Keep port 4000 closed to the internet. Install Docker with
the Compose plugin, Nginx, and curl. The container publishes port 4000 only on
the instance's loopback interface. Nginx forwards HTTPS requests to it.

Create `/opt/zittbooks/api.env` on the instance, owned by the runner user with
mode 600. Use values appropriate to your database and proxy. This file stays
on the instance and is never copied into the image or GitHub Actions.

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

The API image is built from `apps/api/Dockerfile` on a GitHub-hosted runner and
published to GitHub Container Registry with the commit SHA as its tag. It
contains the compiled API, shared packages, and generated Prisma client. The
Lightsail runner pulls that image and starts `deploy/compose.api.yaml`. It
does not build the image or run npm on the instance.

## 3. Register the deployment runner

In the GitHub repository, open **Settings → Actions → Runners → New
self-hosted runner**. Follow the displayed Linux x64 registration commands on
Lightsail. Register it to this repository with the additional label
`zittbooks-api`. Install and start the generated `svc.sh` systemd service as
the unprivileged runner user. That user must be able to run `docker compose`
and read `/opt/zittbooks/api.env`. Docker group membership effectively grants
root access on the instance, so treat that account as privileged.

The workflow at `.github/workflows/deploy-api.yml` runs on pushes to `main`
and can also be started manually. The build job uses GitHub's hosted runner.
The deploy job uses the Lightsail runner, pulls the exact built image, starts
the container, and checks `http://127.0.0.1:4000/api/health`. If the check
fails and a previous image exists, the workflow restores that image. The
workflow is active once it is merged into `main` and the runner is online.
The workflow targets `linux/amd64`, so choose an x86-64 Lightsail instance.
If the GitHub package is private, make sure this repository's Actions have
permission to read its GHCR package. The workflow uses `GITHUB_TOKEN` for
registry access and needs no personal access token on the server.

This repository is currently public. GitHub recommends against using
self-hosted runners with public repositories because untrusted workflow code
can compromise the machine. Make the repository private or put the deployment
workflow in a private repository before registering a persistent runner on
your production instance. Only allow trusted changes into `main`.
Apply database migrations before merging a change that requires new tables or
columns. This workflow deploys the API image and does not run migrations.

Configure Nginx for `api.zittbooks.in` with a reverse proxy to
`http://127.0.0.1:4000`. Forward the original Host and client IP headers.
Set up a TLS certificate for `api.zittbooks.in`, redirect HTTP to HTTPS, and
configure certificate renewal. The API expects one trusted reverse proxy when
`TRUST_PROXY=1`. The container has a health check that also tests database
connectivity. Keep the production database connection outside the image.

Check `https://api.zittbooks.in/api/health`. It returns HTTP 200 with
`database: "connected"` when the service and database are available. It
returns HTTP 503 if the database is unavailable. Check the response headers
from an allowed frontend origin for `Access-Control-Allow-Origin` and
`Access-Control-Allow-Credentials` before connecting the web app.

## 4. Deploy the web app on Vercel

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
