import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// The repo-wide .env lives one level up, next to docker-compose.yml.
config({ path: '../.env', quiet: true });

// Used by drizzle-kit only (generate, check, studio). Services apply
// migrations with src/db/migrate.ts, which needs no dev dependencies.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './migrations',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
});
