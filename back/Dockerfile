# Build from the repository root: docker build -f back/Dockerfile .
# Node runs the TypeScript sources directly (type stripping, Node >= 22.18), so
# there is no compile step: the stages only separate the dependencies.

# Manifests and pnpm, shared by the install stages.
FROM node:22-alpine AS base

WORKDIR /main

# pnpm comes from corepack, at the version pinned in the root package.json.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY shared/package.json shared/
COPY back/package.json back/
COPY front/package.json front/
FROM base AS tools

RUN pnpm install --frozen-lockfile --filter portefolio-back...

COPY shared shared
COPY back back

WORKDIR /main/back

FROM base AS prod-deps

RUN pnpm install --frozen-lockfile --prod --filter portefolio-back...

# The API: production dependencies and sources, without pnpm or dev tools.
FROM node:22-alpine AS runner

ENV NODE_ENV=production
WORKDIR /main

COPY --from=prod-deps /main /main
COPY shared shared
COPY back back

WORKDIR /main/back
USER node
EXPOSE 4000

CMD ["node", "src/main.ts"]
