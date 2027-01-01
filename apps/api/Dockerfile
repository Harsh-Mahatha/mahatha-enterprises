FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY packages/types/package.json ./packages/types/package.json
COPY packages/validation/package.json ./packages/validation/package.json
COPY packages/config/package.json ./packages/config/package.json
COPY packages/calculations/package.json ./packages/calculations/package.json
RUN npm ci
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY . .
# Prisma reads DATABASE_URL while loading prisma.config.ts during generation.
# This placeholder is only used at build time. Runtime receives the real URL.
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npm run db:generate
RUN npm run build:packages && npm run build -w apps/api

FROM node:24-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production PORT=4000
COPY --from=build /app/package.json /app/package-lock.json ./
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/packages/types/package.json ./packages/types/package.json
COPY --from=build /app/packages/validation/package.json ./packages/validation/package.json
COPY --from=build /app/packages/config/package.json ./packages/config/package.json
COPY --from=build /app/packages/calculations/package.json ./packages/calculations/package.json
RUN npm ci --omit=dev --omit=peer --ignore-scripts \
    --workspace=apps/api \
    --workspace=packages/types \
    --workspace=packages/validation \
    --workspace=packages/config \
    --workspace=packages/calculations
# npm installs the optional Prisma CLI peer even with --omit=peer. The API
# needs the generated client, while the CLI and its dependencies are build-only.
RUN rm -rf /app/node_modules/prisma /app/node_modules/@prisma/config \
    /app/node_modules/@prisma/engines /app/node_modules/effect \
    /app/node_modules/mysql2
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/types/dist ./packages/types/dist
COPY --from=build /app/packages/validation/dist ./packages/validation/dist
COPY --from=build /app/packages/config/dist ./packages/config/dist
COPY --from=build /app/packages/calculations/dist ./packages/calculations/dist
WORKDIR /app/apps/api
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=8s --start-period=20s --retries=3 \
  CMD node -e 'fetch("http://127.0.0.1:4000/api/health").then(r => { if (!r.ok) process.exit(1) }).catch(() => process.exit(1))'
CMD ["node", "dist/server.js"]

