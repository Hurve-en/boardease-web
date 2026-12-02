-- payment_submissions was first created by hand in Supabase (see 0012), so the live
-- foreign keys may carry Postgres' default names (*_fkey) instead of Drizzle's (*_fk).
-- Drop whichever exists, then recreate them under the Drizzle names with ON DELETE CASCADE,
-- matching payments.bill_id and bills.tenant_id.
ALTER TABLE "payment_submissions" DROP CONSTRAINT IF EXISTS "payment_submissions_bill_id_fkey";--> statement-breakpoint
ALTER TABLE "payment_submissions" DROP CONSTRAINT IF EXISTS "payment_submissions_bill_id_bills_bill_id_fk";--> statement-breakpoint
ALTER TABLE "payment_submissions" DROP CONSTRAINT IF EXISTS "payment_submissions_submitted_by_fkey";--> statement-breakpoint
ALTER TABLE "payment_submissions" DROP CONSTRAINT IF EXISTS "payment_submissions_submitted_by_tenants_tenant_id_fk";--> statement-breakpoint
ALTER TABLE "payment_submissions" ADD CONSTRAINT "payment_submissions_bill_id_bills_bill_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."bills"("bill_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_submissions" ADD CONSTRAINT "payment_submissions_submitted_by_tenants_tenant_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."tenants"("tenant_id") ON DELETE cascade ON UPDATE no action;
