-- +goose Up
CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE monitors (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name text NOT NULL,
    url text NOT NULL,
    interval_s int NOT NULL CHECK (interval_s IN (30, 60, 300)),
    timeout_s int NOT NULL DEFAULT 5 CHECK (timeout_s BETWEEN 1 AND 30),
    expected_status int NOT NULL DEFAULT 200 CHECK (expected_status BETWEEN 100 AND 599),
    failure_threshold int NOT NULL DEFAULT 3 CHECK (failure_threshold BETWEEN 1 AND 10),
    paused boolean NOT NULL DEFAULT false,
    on_status_page boolean NOT NULL DEFAULT true,
    next_check_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE monitor_state (
  monitor_id uuid PRIMARY KEY REFERENCES monitors(id) ON DELETE CASCADE,
  state text NOT NULL DEFAULT 'unknown' CHECK (state IN ('unknown', 'up', 'down')),
  consecutive_failures  int  NOT NULL DEFAULT 0,
  consecutive_successes int  NOT NULL DEFAULT 0,
  first_failure_at      timestamptz,           -- start of the current failing run
  first_failure_cause   text,
  last_checked_at       timestamptz,
  last_ok               boolean,
  last_status_code      int,
  last_response_ms      int,
  last_event_id         uuid
);

CREATE INDEX monitors_due ON monitors (next_check_at) WHERE NOT paused;
CREATE INDEX monitors_by_user ON monitors (user_id);

-- +goose Down
DROP TABLE monitor_state;
DROP TABLE monitors;
DROP TABLE users;