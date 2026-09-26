# ── Knotic Sense API server ──
# Multi-stage: pnpm fetch layer cached independently of source code

FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

# Dependencies (cached unless package.json / lockfile change)
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod=false

# Runtime
FROM base AS runtime
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
