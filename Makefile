.PHONY: up down migrate migrate-down migrate-status test build lint seed

up:
	docker compose up -d --wait postgres adminer

down:
	docker compose down

migrate:
	docker compose run --rm migrate

migrate-down:
	docker compose run --rm -e GOOSE_COMMAND=down migrate

migrate-status:
	docker compose run --rm -e GOOSE_COMMAND=status migrate

test:
	go test ./...

build: 
	go build ./...

lint:
	@echo "not implemented yet"

seed:
	docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"' < scripts/seed.sql