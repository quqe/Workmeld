FROM oven/bun:1

WORKDIR /app

COPY package.json bun.lock ./
COPY apps/server/package.json apps/server/package.json
COPY apps/web/package.json apps/web/package.json

RUN bun install --frozen-lockfile

COPY apps/server apps/server

ENV PORT=8787
EXPOSE 8787

CMD ["bun", "run", "apps/server/src/index.ts"]
