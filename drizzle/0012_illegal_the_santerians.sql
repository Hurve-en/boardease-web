-- Older installations provisioned this table directly in Supabase.
CREATE TABLE IF NOT EXISTS public.payment_submissions (
    submission_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    bill_id uuid NOT NULL REFERENCES public.bills(bill_id),
    submitted_by uuid NOT NULL REFERENCES public.tenants(tenant_id),
    amount numeric(10, 2) NOT NULL,
    reference_number text NOT NULL,
    receipt_path text,
    status text NOT NULL DEFAULT 'pending',
    reviewed_by uuid REFERENCES public.profiles(id),
    review_note text,
    submitted_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz
);
--> statement-breakpoint
CREATE TYPE "public"."payment_submission_status" AS ENUM('pending', 'approved', 'needs_update');--> statement-breakpoint
ALTER TABLE "payment_submissions" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "payment_submissions" ALTER COLUMN "status" SET DATA TYPE "public"."payment_submission_status" USING "status"::"public"."payment_submission_status";--> statement-breakpoint
ALTER TABLE "payment_submissions" ALTER COLUMN "status" SET DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE "payment_submissions" ENABLE ROW LEVEL SECURITY;