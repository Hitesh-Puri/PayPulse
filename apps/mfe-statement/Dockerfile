# --- Build stage ---
FROM node:20-alpine AS build
WORKDIR /repo
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages packages
COPY apps/mfe-statement apps/mfe-statement
RUN pnpm install --frozen-lockfile
ENV NEXT_STANDALONE=1
RUN pnpm --filter @paypulse/mfe-statement build

# --- Runtime stage (Next.js standalone output) ---
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=build /repo/apps/mfe-statement/.next/standalone ./
COPY --from=build /repo/apps/mfe-statement/.next/static ./apps/mfe-statement/.next/static
EXPOSE 3000
CMD ["node", "apps/mfe-statement/server.js"]
