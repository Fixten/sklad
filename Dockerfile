FROM node:24-alpine AS base
ENV CI=true

# ---------------------------------------------------------------------------
# fetch: download every package in the lockfile into a cached store.
FROM base AS fetch
WORKDIR /usr/src/app

# install pnpm
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:/pnpm:$PATH"
RUN corepack enable

# better-sqlite3 compiles from source during `pnpm install` in `deps`, which
# inherits this stage. Keep it before the lockfile COPY so dependency updates
# don't invalidate the toolchain layer.
RUN apk add --no-cache python3 make g++

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm fetch --store-dir /var/cache/pnpm

# ---------------------------------------------------------------------------
FROM fetch AS deps

COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install --store-dir /var/cache/pnpm --frozen-lockfile --offline

# the whole workspace at once: every project the lockfile records is on disk
COPY . .

# ---------------------------------------------------------------------------
FROM deps AS build-backend

RUN pnpm --filter backend build
RUN pnpm deploy --filter=backend --prod /prod/backend

# ---------------------------------------------------------------------------
FROM deps AS build-frontend

# the frontend bakes its API config into the bundle at build time
ARG BACKEND_PORT
ARG FRONTEND_PORT
ARG VITE_BACKEND_URL
ENV BACKEND_PORT=$BACKEND_PORT
ENV FRONTEND_PORT=$FRONTEND_PORT
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL

RUN pnpm --filter frontend build
RUN pnpm deploy --filter=frontend --prod /prod/frontend

# ---------------------------------------------------------------------------
FROM base AS backend
WORKDIR /prod/backend
COPY --from=build-backend /usr/src/app/backend/public ./public
COPY --from=build-backend /prod/backend/build ./build
COPY --from=build-backend /prod/backend/node_modules ./node_modules
COPY --from=build-backend /prod/backend/package.json ./package.json
COPY --from=build-backend /usr/src/app/features.config.json /prod/features.config.json
COPY --from=build-backend /usr/src/app/backend/drizzle ./drizzle
CMD [ "./node_modules/.bin/pm2-runtime", "build/index.js" ]

# ---------------------------------------------------------------------------
FROM base AS frontend
WORKDIR /prod/frontend
COPY --from=build-frontend /usr/src/app/frontend/dist ./dist
COPY --from=build-frontend /prod/frontend/server.js ./server.js
COPY --from=build-frontend /prod/frontend/node_modules ./node_modules
COPY --from=build-frontend /prod/frontend/package.json ./package.json
CMD [ "./node_modules/.bin/pm2-runtime", "server.js" ]
