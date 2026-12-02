# One Dockerfile for every Node service; docker-compose.yml picks a stage with `target`.

# Stage 1: install all dependencies and compile TypeScript to dist/
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
COPY scripts ./scripts
RUN npm run build

# Stage 2: production dependencies only
FROM node:24-slim AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Stage 3: runtime base shared by the services, running as the non-root `node` user
FROM node:24-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node

# One-shot: apply migrations (and, with a different command, the seed)
FROM runtime AS migrate
COPY migrations ./migrations
CMD ["node", "dist/src/db/migrate.js"]

FROM runtime AS fake-target
EXPOSE 9000
CMD ["node", "dist/scripts/fake-target/main.js"]
