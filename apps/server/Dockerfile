FROM oven/bun:1

WORKDIR /app

COPY package.json bun.lock tsconfig.base.json ./
COPY apps/server/package.json apps/server/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json

RUN bun install --frozen-lockfile

COPY packages/shared packages/shared
COPY apps/server apps/server
COPY apps/web apps/web

RUN bun run build:web

ENV PORT=8787
EXPOSE 8787

CMD ["bun", "run", "apps/server/src/index.ts"]
