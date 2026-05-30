# --- Build stage ---
FROM node:20-alpine AS build
WORKDIR /repo
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages packages
COPY apps/root-config apps/root-config
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @paypulse/root-config build

# --- Runtime stage ---
FROM nginx:1.27-alpine AS runtime
COPY apps/root-config/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/root-config/dist /usr/share/nginx/html
EXPOSE 80
