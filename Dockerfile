FROM node:20-slim AS builder

RUN apt-get update && apt-get install -y \
chromium \
fonts-liberation \
libnss3 \
libxss1 \
libasound2 \
libatk-bridge2.0-0 \
libgtk-3-0 \
sqlite3 \ 
libsqlite3-dev \
&& rm -rf /var/lib/apt/lists/*

RUN npm install -g pnpm

WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./

COPY apps/nest/package.json ./apps/nest/
COPY apps/react/package.json ./apps/react/
COPY packages/schemas/package.json ./packages/schemas/
COPY packages/types/package.json ./packages/types/

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm --filter @scheduler/types build
RUN pnpm --filter @scheduler/schemas build
RUN pnpm --filter @scheduler/nest build
RUN pnpm --filter @scheduler/react build

ENV NODE_ENV=production
ENV PORT=3000
ENV CHROME_BIN=/usr/bin/chromium
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true

EXPOSE 4000

CMD ["node", "apps/nest/dist/src/main.js"]
