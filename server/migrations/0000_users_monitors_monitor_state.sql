CREATE TABLE "monitor_state" (
	"monitor_id" uuid PRIMARY KEY NOT NULL,
	"state" text DEFAULT 'unknown' NOT NULL,
	"consecutive_failures" integer DEFAULT 0 NOT NULL,
	"consecutive_successes" integer DEFAULT 0 NOT NULL,
	"first_failure_at" timestamp with time zone,
	"first_failure_cause" text,
	"last_checked_at" timestamp with time zone,
	"last_ok" boolean,
	"last_status_code" integer,
	"last_response_ms" integer,
	"last_event_id" uuid,
	CONSTRAINT "monitor_state_state_check" CHECK ("monitor_state"."state" IN ('unknown', 'up', 'down'))
);
--> statement-breakpoint
CREATE TABLE "monitors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"interval_s" integer NOT NULL,
	"timeout_s" integer DEFAULT 5 NOT NULL,
	"expected_status" integer DEFAULT 200 NOT NULL,
	"failure_threshold" integer DEFAULT 3 NOT NULL,
	"paused" boolean DEFAULT false NOT NULL,
	"on_status_page" boolean DEFAULT true NOT NULL,
	"next_check_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "monitors_interval_s_check" CHECK ("monitors"."interval_s" IN (30, 60, 300)),
	CONSTRAINT "monitors_timeout_s_check" CHECK ("monitors"."timeout_s" BETWEEN 1 AND 30),
	CONSTRAINT "monitors_expected_status_check" CHECK ("monitors"."expected_status" BETWEEN 100 AND 599),
	CONSTRAINT "monitors_failure_threshold_check" CHECK ("monitors"."failure_threshold" BETWEEN 1 AND 10)
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "monitor_state" ADD CONSTRAINT "monitor_state_monitor_id_monitors_id_fk" FOREIGN KEY ("monitor_id") REFERENCES "public"."monitors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "monitors" ADD CONSTRAINT "monitors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "monitors_due" ON "monitors" USING btree ("next_check_at") WHERE NOT "monitors"."paused";--> statement-breakpoint
CREATE INDEX "monitors_by_user" ON "monitors" USING btree ("user_id");