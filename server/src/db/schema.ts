// Beacon data model. Spec section 7 is the source of truth.
//
// Column names are written out in snake_case so the SQL in spec sections 7 and 8
// matches the database exactly; the TypeScript property names are camelCase.
// `drizzle-kit generate` turns changes to this file into SQL migrations in
// /migrations, including the CHECK constraints and partial indexes.

import { sql } from 'drizzle-orm';
import { boolean, check, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(), // DEFAULT gen_random_uuid()
  email: text('email').notNull().unique(), // stored lower-cased
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
});

export const monitors = pgTable(
  'monitors',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    url: text('url').notNull(),
    intervalS: integer('interval_s').notNull(),
    timeoutS: integer('timeout_s').notNull().default(5),
    expectedStatus: integer('expected_status').notNull().default(200),
    failureThreshold: integer('failure_threshold').notNull().default(3),
    paused: boolean('paused').notNull().default(false),
    onStatusPage: boolean('on_status_page').notNull().default(true),
    nextCheckAt: timestamptz('next_check_at').notNull().defaultNow(),
    createdAt: timestamptz('created_at').notNull().defaultNow(),
  },
  (t) => [
    check('monitors_interval_s_check', sql`${t.intervalS} IN (30, 60, 300)`),
    check('monitors_timeout_s_check', sql`${t.timeoutS} BETWEEN 1 AND 30`),
    check('monitors_expected_status_check', sql`${t.expectedStatus} BETWEEN 100 AND 599`),
    check('monitors_failure_threshold_check', sql`${t.failureThreshold} BETWEEN 1 AND 10`),
    // The scheduler's claim query (spec 8.1) only ever looks at active monitors.
    index('monitors_due').on(t.nextCheckAt).where(sql`NOT ${t.paused}`),
    index('monitors_by_user').on(t.userId),
  ],
);

// One row per monitor, created with the monitor, owned by the incident detector.
export const monitorState = pgTable(
  'monitor_state',
  {
    monitorId: uuid('monitor_id')
      .primaryKey()
      .references(() => monitors.id, { onDelete: 'cascade' }),
    // `enum` here only narrows the TypeScript type; the CHECK below enforces it in the database.
    state: text('state', { enum: ['unknown', 'up', 'down'] })
      .notNull()
      .default('unknown'),
    consecutiveFailures: integer('consecutive_failures').notNull().default(0),
    consecutiveSuccesses: integer('consecutive_successes').notNull().default(0),
    firstFailureAt: timestamptz('first_failure_at'), // start of the current failing run
    firstFailureCause: text('first_failure_cause'),
    lastCheckedAt: timestamptz('last_checked_at'),
    lastOk: boolean('last_ok'),
    lastStatusCode: integer('last_status_code'),
    lastResponseMs: integer('last_response_ms'),
    lastEventId: uuid('last_event_id'),
  },
  (t) => [check('monitor_state_state_check', sql`${t.state} IN ('unknown', 'up', 'down')`)],
);
