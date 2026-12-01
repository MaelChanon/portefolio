# Build from the repository root: docker build -f back/Dockerfile .
FROM node:22-alpine

WORKDIR /main

# pnpm comes from corepack, at the version pinned in the root package.json.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY shared/package.json shared/
COPY back/package.json back/
COPY front/package.json front/
# Only the back and what it depends on.
RUN pnpm install --frozen-lockfile --filter portefolio-back...

COPY shared shared
COPY back back

WORKDIR /main/back
EXPOSE 4000

# Node runs the TypeScript sources directly (type stripping, Node >= 22.18).
CMD ["node", "src/main.ts"]
