# --- Build stage ---
FROM node:20-alpine AS build
WORKDIR /repo
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages packages
COPY apps/mfe-payouts apps/mfe-payouts
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @paypulse/mfe-payouts build

# --- Runtime stage ---
FROM nginx:1.27-alpine AS runtime
COPY apps/mfe-payouts/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/mfe-payouts/dist /usr/share/nginx/html
EXPOSE 80
