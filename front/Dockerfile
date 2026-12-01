# Build from the repository root: docker build -f front/Dockerfile --build-arg VITE_API_URL=https://api.example.com .
FROM node:22-alpine AS builder

WORKDIR /main

# pnpm comes from corepack, at the version pinned in the root package.json.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY shared/package.json shared/
COPY back/package.json back/
COPY front/package.json front/
RUN pnpm install --frozen-lockfile --filter portefolio-front...

COPY shared shared
COPY front front

# Vite inlines the API URL into the bundle at build time.
ARG VITE_API_URL=http://localhost:4000
ENV VITE_API_URL=$VITE_API_URL
RUN pnpm --filter portefolio-front build

# The front is a static bundle: any static server will do.
FROM nginx:1.27-alpine AS runner

COPY --from=builder /main/front/dist /usr/share/nginx/html
EXPOSE 80
