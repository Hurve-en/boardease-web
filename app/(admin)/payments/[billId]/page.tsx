import Link from "next/link";
import { z } from "zod";
import { verifyAdmin } from "@/lib/dal";
import { getBillDetails } from "@/lib/billing";
import { getPaymentSubmissions } from "@/lib/payment";
import { resolveMonth } from "@/lib/dates";
import { PAYMENTS_PATH, type Receipt } from "@/lib/payment-ui";
import { buttonClass } from "@/app/components/ui/button-class";
import PaymentDetail from "../PaymentDetail";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bill payments" };

async function loadReceipts(billId: string): Promise<Receipt[] | null> {
    try {
        const rows = await getPaymentSubmissions({ billId });
        return rows.map((row) => ({
            submissionId: row.submissionId,
            status: row.status,
            amount: row.amount,
            referenceNumber: row.referenceNumber,
            receiptUrl: row.receiptUrl,
            submittedAt: row.submittedAt.toISOString(),
            reviewedAt: row.reviewedAt?.toISOString() ?? null,
            reviewNote: row.reviewNote,
            tenantFirstName: row.tenantFirstName,
            tenantLastName: row.tenantLastName,
        }));
    } catch (error) {
        console.error("LOAD PAYMENT SUBMISSIONS ERROR:", error);
        return null;
    }
}

export default async function PaymentDetailPage({
    params,
    searchParams,
}: {
    params: Promise<{ billId: string }>;
    searchParams: Promise<{ month?: string; proof?: string }>;
}){
    await verifyAdmin();
    const { billId } = await params;
    const { month, proof } = await searchParams;

    const [details, receipts] = z.uuid().safeParse(billId).success
        ? await Promise.all([getBillDetails(billId), loadReceipts(billId)])
        : [undefined, null];

    if(!details){
        return (
            <div className="dashboard-content">
                <section className="panel text-center">
                    <h1 className="m-0 text-lg font-semibold text-(--be-text-primary)">Bill not found</h1>
                    <p className="mb-5 mt-2 text-sm text-(--be-text-muted)">
                        This bill doesn&apos;t exist or has been deleted.
                    </p>
                    <Link
                        href={`${PAYMENTS_PATH}?month=${resolveMonth(month)}`}
                        className={buttonClass({ variant: "secondary" })}
                    >
                        Back to payments
                    </Link>
                </section>
            </div>
        );
    }

    const { bill } = details;
    return (
        <PaymentDetail
            // Without a month in the link, go back to the bill's own month.
            month={month ? resolveMonth(month) : bill.billingMonth.slice(0, 7)}
            proof={proof}
            bill={{
                billId: bill.billId,
                tenantName: bill.tenantName,
                roomNumber: bill.roomNumber,
                billingMonth: bill.billingMonth,
                totalAmount: bill.totalAmount,
                outstandingBalance: bill.outstandingBalance,
                dueDate: bill.dueDate,
                status: bill.status,
            }}
            receipts={receipts ?? []}
            receiptsFailed={receipts === null}
        />
    );
}
