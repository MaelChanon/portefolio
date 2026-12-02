# Build from the repository root: docker build -f front/Dockerfile .
FROM node:22-alpine AS builder

WORKDIR /main

# pnpm comes from corepack, at the version pinned in the root package.json.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY front/package.json front/
RUN pnpm install --frozen-lockfile --filter portefolio-front...

COPY front front
RUN pnpm --filter portefolio-front build

# The front is a static bundle: any static server will do.
FROM nginx:1.27-alpine AS runner

COPY --from=builder /main/front/dist /usr/share/nginx/html
COPY front/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
