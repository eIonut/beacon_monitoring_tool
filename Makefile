.PHONY: up down migrate migrate-generate seed test typecheck build lint

up:
	docker compose up -d --wait postgres adminer

down:
	docker compose down

# Apply pending migrations from server/migrations/ (safe to run twice).
migrate:
	docker compose run --rm --build migrate

# Turn changes in server/src/db/schema.ts into a new SQL migration.
migrate-generate:
	npm --prefix server run db:generate

seed:
	docker compose run --rm --build migrate node dist/scripts/seed.js

test:
	npm --prefix server test

typecheck:
	npm --prefix server run typecheck

build:
	npm --prefix server run build

lint:
	npm --prefix server run lint
