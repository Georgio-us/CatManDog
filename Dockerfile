FROM node:22-bookworm-slim AS storefront-build

WORKDIR /source
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN npm run build:storefront

FROM node:22-bookworm-slim

ENV NODE_ENV=production
ENV DEBIAN_FRONTEND=noninteractive

# The Railway database runs PostgreSQL 18. pg_dump must be at least that major version.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && install -d /usr/share/postgresql-common/pgdg \
    && curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc \
      -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc \
    && printf '%s\n' \
      'Types: deb' \
      'URIs: https://apt.postgresql.org/pub/repos/apt' \
      'Suites: bookworm-pgdg' \
      'Components: main' \
      'Signed-By: /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc' \
      > /etc/apt/sources.list.d/pgdg.sources \
    && apt-get update \
    && apt-get install -y --no-install-recommends postgresql-client-18 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
COPY --from=storefront-build /source/.storefront-build/index.html ./index.html
COPY --from=storefront-build /source/.storefront-build/assets/ ./storefront-build/

EXPOSE 8080
CMD ["node", "server/index.js"]
