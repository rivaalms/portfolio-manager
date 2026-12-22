FROM node:26-slim AS build
WORKDIR /app
RUN npm install -g pnpm@12.16.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# Config wajib punya env waktu build, tapi nilainya baru dipakai waktu jalan. Ini isian palsu.
RUN DOCKER_BUILD=1 \
    SERVER_URL=http://localhost:3000 \
    DATABASE_URL=postgresql://build@localhost/build \
    PAYLOAD_SECRET=build \
    S3_ENDPOINT=http://localhost:9000 S3_REGION=build S3_BUCKET=build \
    S3_ACCESS_KEY_ID=build S3_SECRET_ACCESS_KEY=build \
    pnpm build

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
