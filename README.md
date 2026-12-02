# Beacon

Uptime monitoring tool: checks HTTP endpoints on a schedule, detects incidents
and sends notifications. See `specs/` for the full project spec and backlog.

Stack: TypeScript on Node.js 24, Express 5, PostgreSQL with Drizzle ORM, Kafka,
Next.js. Spec section 20 lists the libraries and why.

## Layout

- `server/`: the backend, one TypeScript package for three services
  - `src/apps/api`, `src/apps/checker`, `src/apps/worker`: service entry points
  - `src/`: shared code (`check`, `db`, `events`, `http`, `incident`, ...)
  - `src/db/schema.ts`: the database schema; `migrations/` holds the SQL drizzle-kit generates from it
  - `scripts/`: seed data and the fake target server
- `ui/`: the Next.js app (added later)
- `deploy/`: production files; `specs/`: spec and backlog
- Root: `docker-compose.yml`, `Makefile`, `.env.example` and CI, shared by all services

## Development

Needs Node.js 24 (`.nvmrc`) and Docker. Copy `.env.example` to `.env` first.

```sh
npm --prefix server install
make up        # start PostgreSQL and Adminer
make migrate   # apply migrations (safe to run twice)
make seed      # one dev user and two monitors (safe to run twice)
make test      # Vitest
make lint      # ESLint
make typecheck # tsc
make down      # stop services
```

Changing the schema: edit `server/src/db/schema.ts`, run `make migrate-generate`,
review the new SQL file in `server/migrations/`, then `make migrate`.

The fake target (`docker compose up -d --build fake-target`, port 9000) answers with
whatever you tell it to:

```sh
curl -X POST localhost:9000/_control -H 'content-type: application/json' -d '{"status":503}'
```
