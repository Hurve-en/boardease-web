CREATE TABLE IF NOT EXISTS "push_tokens" (
	"token" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL CONSTRAINT "push_tokens_user_id_users_id_fk" REFERENCES auth.users(id) ON DELETE CASCADE,
	"platform" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "push_tokens" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "push_tokens_user_id_idx" ON "push_tokens" USING btree ("user_id");
