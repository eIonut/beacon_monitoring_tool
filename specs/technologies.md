- PostgreSQL
- Node.js 24, TypeScript
- Express 5
- Drizzle ORM, drizzle-kit

- React
- Zustand
- Zod
- Tanstack Query
- React Hook Form
- React Router
- Lucide React

- Docker
- Redis
- Kafka

- Resend

- Playwright
- Vitest

## 20. Defaults already chosen

Check that each library is still maintained before you commit to it.

| Area | Default | Why |
| --- | --- | --- |
| Runtime and language | Node.js 24 LTS, TypeScript in strict mode, ES modules | One language from database to browser |
| HTTP framework | Express 5 | The most common Node framework; version 5 sends rejected async handlers to the error middleware |
| Database access | Drizzle ORM on node-postgres (`pg`) | Typed queries that read like SQL: `FOR UPDATE SKIP LOCKED`, `ON CONFLICT … DO UPDATE` and row locks without raw strings |
| Migrations | drizzle-kit | Generates plain SQL files from `server/src/db/schema.ts`, CHECK constraints and partial indexes included; `server/src/db/migrate.ts` applies them |
| Validation | Zod | One schema for API bodies, Kafka payloads and web forms |
| Kafka client | `@confluentinc/kafka-javascript` | Maintained by Confluent on librdkafka; idempotent producer, manual commits, partition pause; KafkaJS-style API. KafkaJS itself is no longer maintained |
| Outbound HTTP (checks, webhooks) | undici | Its `connect` options let you validate the resolved address and connect to it; redirects are followed by hand |
| Password hashing | argon2id (`argon2` package) | Current recommended default |
| Rate limiting | `express-rate-limit` | Per-address limits on the auth routes (SEC-5) |
| Logging | pino | Fast structured JSON logs |
| Metrics | prom-client | Prometheus format |
| Service tests | Vitest, Supertest, Testcontainers | Same test runner as the web app; real Kafka and PostgreSQL in integration tests |
| Event encoding | JSON with `schema_version` | Readable; mention Protobuf as the next step |
| Reliable publish | Outbox table | Simpler to explain than Kafka transactions |
| Email | SMTP with Nodemailer | Works with a local catcher and any provider |
| Styling | Tailwind CSS | You already use it |
| Forms | React Hook Form and Zod | You already use them |
| Server state | TanStack Query | Clear split from the Zustand store |
| Charts | Hand-drawn SVG | A stronger frontend story than a chart library |
| Unit and component tests | Vitest with Testing Library | Fast feedback while developing |
| Browser tests | Playwright (`@playwright/test`) | Real browser against the real stack; traces to debug failures |
| Status page caching | Next.js server caching with a 30 s lifetime | Read the current Next.js caching docs before implementing |
| Reverse proxy | Caddy | Automatic HTTPS |

---
