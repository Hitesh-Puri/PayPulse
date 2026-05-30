# --- Build stage ---
FROM node:20-alpine AS build
WORKDIR /repo
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/config/package.json packages/config/package.json
COPY apps/bff/package.json apps/bff/package.json
RUN pnpm install --frozen-lockfile

COPY packages/config packages/config
COPY apps/bff apps/bff
RUN pnpm --filter @paypulse/bff build && pnpm --filter @paypulse/bff deploy --prod /app

# --- Runtime stage ---
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /repo/apps/bff/dist ./dist
EXPOSE 4000
CMD ["node", "dist/main.js"]
