# El contexto de construcción sigue siendo la raíz del repositorio.
FROM node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203 AS dependencies
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

# Los dos modos usan las mismas dependencias, Monaco y cliente Prisma.
FROM dependencies AS prepared
ENV NEXT_TELEMETRY_DISABLED=1
RUN chown node:node /app
USER node
RUN mkdir -p public/monaco .local/mail \
    && cp -R node_modules/monaco-editor/min/vs public/monaco/vs
COPY --chown=node:node prisma.config.ts ./
COPY --chown=node:node prisma/schema.prisma ./prisma/
# Prisma exige una URL al generar; no se conecta a esta base.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build node node_modules/prisma/build/index.js generate
COPY --chown=node:node . .
EXPOSE 3000

FROM prepared AS development
ENV NODE_ENV=development
RUN mkdir -m 700 .local/profiles
# No usar npm run dev: su predev intenta iniciar el PostgreSQL nativo.
CMD ["node", "node_modules/next/dist/bin/next", "dev", "--hostname", "0.0.0.0"]

# Instalar el navegador del lockfile solo bajo demanda. Los cambios de fuentes
# no invalidan la descarga ni duplican node_modules en otra capa.
FROM dependencies AS browser
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright NEXT_TELEMETRY_DISABLED=1
RUN node node_modules/@playwright/test/cli.js install --with-deps chromium \
    && rm -rf /var/lib/apt/lists/* && chown node:node /app
USER node
COPY --from=prepared --chown=node:node /app/public/monaco ./public/monaco
COPY --from=prepared --chown=node:node /app/src/generated ./src/generated
COPY --chown=node:node . .
RUN mkdir -p .local/mail && ln -s /results/screenshots .local/screenshots \
    && ln -s /results/performance .local/performance
CMD ["node", "--import", "tsx", "tests/support/run-browser.ts"]

FROM prepared AS runtime
ENV NODE_ENV=production
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build \
    BETTER_AUTH_URL=http://127.0.0.1:3000 \
    BETTER_AUTH_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))") \
    node node_modules/next/dist/bin/next build
CMD ["node", "node_modules/next/dist/bin/next", "start", "--hostname", "0.0.0.0"]
