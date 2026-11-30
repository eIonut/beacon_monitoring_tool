INSERT INTO users (id, email, password_hash)
VALUES ('00000000-0000-0000-0000-000000000101', 'dev@beacon.local', '41b89d10619cdd3e30fb6c401c17c7d9')
ON CONFLICT DO NOTHING;

INSERT INTO monitors (id, user_id, name, url, interval_s)
VALUES
  ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000101', 'fake-target', 'http://fake-target:9000/', 30),
  ('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000101', 'gabrielenache.com', 'https://gabrielenache.com/', 60)
ON CONFLICT (id) DO NOTHING;