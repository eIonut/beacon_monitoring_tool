// Development seed: one user, a monitor on the fake target, one on gabrielenache.com.
// Safe to run repeatedly: every insert skips rows that already exist.
import { createDb } from '../src/db/client.js';
import { monitors, monitorState, users } from '../src/db/schema.js';

const DEV_USER_ID = '00000000-0000-0000-0000-000000000101';

const seedMonitors = [
  { id: '00000000-0000-0000-0000-000000000201', name: 'fake-target', url: 'http://fake-target:9000/', intervalS: 30 },
  { id: '00000000-0000-0000-0000-000000000202', name: 'gabrielenache.com', url: 'https://gabrielenache.com/', intervalS: 60 },
];

const { db, pool } = createDb();

try {
  await db.transaction(async (tx) => {
    await tx
      .insert(users)
      // Placeholder, not a real password hash: sign-in arrives with BCN-34 (argon2id).
      .values({ id: DEV_USER_ID, email: 'dev@beacon.local', passwordHash: '41b89d10619cdd3e30fb6c401c17c7d9' })
      .onConflictDoNothing();

    await tx
      .insert(monitors)
      .values(seedMonitors.map((m) => ({ ...m, userId: DEV_USER_ID })))
      .onConflictDoNothing({ target: monitors.id });

    // Every monitor has a state row (spec section 7).
    await tx
      .insert(monitorState)
      .values(seedMonitors.map((m) => ({ monitorId: m.id })))
      .onConflictDoNothing({ target: monitorState.monitorId });
  });
  console.log('seed applied');
} finally {
  await pool.end();
}
