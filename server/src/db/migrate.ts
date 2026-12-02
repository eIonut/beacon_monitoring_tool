// Applies pending SQL migrations from /migrations and exits.
// Safe to run repeatedly: applied migrations are recorded in drizzle.__drizzle_migrations.
import { migrate } from 'drizzle-orm/node-postgres/migrator';

import { createDb } from './client.js';

const { db, pool } = createDb();

try {
  await migrate(db, { migrationsFolder: 'migrations' });
  console.log('migrations applied');
} finally {
  await pool.end();
}
