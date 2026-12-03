"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { billNumber } from "@/lib/bill-math";
import Button from "@/app/components/ui/Button";
import { buttonClass } from "@/app/components/ui/button-class";
import Input from "@/app/components/ui/Field";
import {
    PAYMENTS_PATH,
    manilaToday,
    money,
    monthLabel,
    dateTime,
    statusClass,
    submissionStatusClass,
    statusLabel,
    type Bill,
    type Receipt,
} from "@/lib/payment-ui";

function Detail({ label, children }: { label: string; children: ReactNode }){
    return (
        <div>
            <dt className="text-[12.5px] font-medium text-(--be-text-muted)">
                {label}
            </dt>
            <dd className="m-0 mt-1 text-sm text-(--be-text-primary)">{children}</dd>
        </div>
    );
}

function ReceiptDetails({ receipt }: { receipt: Receipt }){
    const submittedBy =
        `${receipt.tenantFirstName ?? ""} ${receipt.tenantLastName ?? ""}`.trim() || "—";

    return (
        <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={submissionStatusClass(receipt.status)}>
                    {statusLabel(receipt.status)}
                </span>
                <strong className="text-xl text-(--be-text-primary)">{money(receipt.amount)}</strong>
            </div>

            <dl className="m-0 grid gap-4">
                <Detail label="Reference number">{receipt.referenceNumber || "—"}</Detail>
                <Detail label="Date submitted">{dateTime(receipt.submittedAt)}</Detail>
                <Detail label="Submitted by">{submittedBy}</Detail>

                {receipt.reviewedAt && (
                    <Detail label="Date reviewed">{dateTime(receipt.reviewedAt)}</Detail>
                )}
                {receipt.reviewNote && (
                    <Detail label="Review note">{receipt.reviewNote}</Detail>
                )}
            </dl>
        </div>
    );
}

// The bill and its receipts are loaded on the server (payments/[billId]/page.tsx);
// this component handles the payment form and the receipt preview.
export default function PaymentDetail({
    bill,
    receipts,
    receiptsFailed,
    month,
    proof,
}: {
    bill: Bill;
    receipts: Receipt[];
    receiptsFailed: boolean;
    month: string;
    proof?: string;
}){
    const router = useRouter();
    const [refreshing, startRefresh] = useTransition();
    const backHref = `${PAYMENTS_PATH}?month=${month}`;

    const [amount, setAmount] = useState("");
    const [paymentDate, setPaymentDate] = useState(manilaToday);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [errorField, setErrorField] = useState<"amount" | "date" | null>(null);
    const [success, setSuccess] = useState("");
    const [previewReceipt, setPreviewReceipt] = useState<Receipt | null>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const previewTriggerRef = useRef<HTMLElement | null>(null);

    // Opened from a proof link: bring that proof into view once.
    useEffect(() => {
        if (proof) document.getElementById(`proof-${proof}`)?.scrollIntoView({block: "center"});
    }, [proof]);

    // Open the receipt pop-up as a modal dialog: the page behind it is inert, Escape closes it,
    // focus starts on the Close button and returns to the thumbnail that opened it.
    useEffect(() => {
        const dialog = dialogRef.current;
        if(!previewReceipt || !dialog || dialog.open) return;
        dialog.showModal();
        closeButtonRef.current?.focus();
    }, [previewReceipt]);

    function openPreview(receipt: Receipt, trigger: HTMLElement){
        previewTriggerRef.current = trigger;
        setPreviewReceipt(receipt);
    }

    function handlePreviewClosed(){
        setPreviewReceipt(null);
        previewTriggerRef.current?.focus();
        previewTriggerRef.current = null;
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>){
        event.preventDefault();
        setError("");
        setErrorField(null);
        setSuccess("");

        // Show the message in the banner, mark the field invalid and move focus to it.
        function fieldError(field: "amount" | "date", message: string){
            setError(message);
            setErrorField(field);
            requestAnimationFrame(() => document.getElementById(`payment-${field}`)?.focus());
        }

        const amountInCents = Math.round(Number(amount) * 100);
        const balanceInCents = Math.round(Number(bill.outstandingBalance) * 100);

        if (!/^\d+(\.\d{1,2})?$/.test(amount) || amountInCents <= 0) {
            fieldError("amount", "Enter an amount greater than zero with up to two decimal places.");
            return;
        }
        if(amountInCents > balanceInCents){
            fieldError("amount", "The payment cannot exceed the outstanding balance.");
            return;
        }
        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate) ||
            new Date(`${paymentDate}T00:00:00Z`).toISOString().slice(0, 10) !==
                paymentDate
        ) {
            fieldError("date", "Enter a valid payment date.");
            return;
        }

        setSaving(true);
        // Recording a payment while reviewing a pending proof approves that proof.
        const submissionId = receipts.find(
            (receipt) => receipt.submissionId === proof && receipt.status === "pending",
        )?.submissionId;

        try {
            const response = await fetch("/api/payments", {
                method: "POST",
                headers: { "Content-Type": "application/json"},
                body: JSON.stringify({
                    billId: bill.billId,
                    amount: amountInCents / 100,
                    paymentDate,
                    submissionId,
                }),
            });
            const data = await response.json();

            if(!response.ok){
                throw new Error(data.error || "Could not record payment.");
            }

            setSuccess("Payment recorded.");
            setAmount("");
            // Re-render the server page so the balance, status and proofs are current.
            startRefresh(() => router.refresh());
        } catch (cause) {
            setError(
                cause instanceof Error ? cause.message : "Could not record payment.",
            );
        }finally{
            setSaving(false);
        }
    }

    const paid = Number(bill.totalAmount) - Number(bill.outstandingBalance);
    const fullyPaid = Number(bill.outstandingBalance) <= 0;
    const overdue = !fullyPaid && bill.dueDate < manilaToday();

    return (
        <div className="dashboard-content">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1>
                        Bill {billNumber(bill.billingMonth, bill.roomNumber)}
                    </h1>
                    <p>
                        {bill.tenantName}, Room {bill.roomNumber ?? "—"}, {monthLabel(bill.billingMonth)}
                    </p>
                </div>
                <Link
                    href={backHref}
                    className={buttonClass({ variant: "secondary" })}
                >
                    Back to payments
                </Link>
            </div>

            {error && (
                <p id="payment-error" role="alert" className="mb-4 rounded-lg bg-(--be-danger-surface) px-4 py-3 text-sm text-(--be-danger-text)">
                    {error}
                </p>
            )}
            {success && (
                <p role="status" className="payment-confirmation mb-4 rounded-lg bg-(--be-success-surface) px-4 py-3 text-sm text-(--be-success-text)">
                    {success}
                </p>
            )}

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_390px]">
                <div className="min-w-0">
                    <section className="panel">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-(--be-border-subtle) pb-4">
                            <div>
                                <h2 className="m-0 text-xl font-semibold text-(--be-text-primary)">
                                    {monthLabel(bill.billingMonth)}
                                </h2>
                                <p className="mt-1 text-xs text-(--be-text-muted)">
                                    Due {new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${bill.dueDate}T00:00:00Z`))}
                                </p>
                            </div>
                            <span className={statusClass(bill.status)}>
                                {statusLabel(bill.status)}
                            </span>
                        </div>

                        <div className="grid gap-4 py-5 text-sm">
                            <div className="flex justify-between gap-4 text-(--be-text-muted)">
                                <span>Total bill</span>
                                <strong className="text-base text-(--be-text-primary)">{money(bill.totalAmount)}</strong>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 border-t border-(--be-border-subtle) pt-4">
                            <div>
                                <p className="m-0 text-xs text-(--be-text-muted)">Payments recorded</p>
                                <strong className="mt-1 block text-2xl font-semibold text-(--be-text-primary)">
                                    {money(paid)}
                                </strong>
                            </div>
                            <div>
                                <p className="m-0 text-xs text-(--be-text-muted)">Outstanding balance</p>
                                <strong className={`mt-1 block text-2xl font-semibold ${overdue ? "text-(--be-danger-text)" : "text-(--be-text-primary)"}`}>
                                    {money(bill.outstandingBalance)}
                                </strong>
                            </div>
                        </div>
                    </section>

                    <p className="mt-3 text-[12.5px] text-(--be-text-muted)">
                        Linked to bill {billNumber(bill.billingMonth, bill.roomNumber)}. Saving a payment updates the outstanding balance.
                    </p>

                    <section className="mt-5">
                        <h2 className="mb-3 text-base font-semibold text-(--be-text-primary)">
                            Receipt images
                            {receipts.length > 0 && (
                                <span className="ml-2 text-xs font-normal text-(--be-text-muted)">
                                    {receipts.length} submitted
                                </span>
                            )}
                        </h2>

                        {receipts.length > 0 ? (
                            <div className="grid gap-4">
                                {receipts.map((receipt) => (
                                    <article
                                        id={`proof-${receipt.submissionId}`}
                                        key={receipt.submissionId}
                                        className="panel flex flex-col gap-5 sm:flex-row"
                                    >
                                        {receipt.receiptUrl ? (
                                            <button
                                                type="button"
                                                onClick={(event) => openPreview(receipt, event.currentTarget)}
                                                className="group relative block h-80 w-full shrink-0 overflow-hidden rounded-xl border border-(--be-border-strong) bg-(--be-surface-muted) sm:w-72"
                                                aria-label="View full receipt image"
                                            >
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={receipt.receiptUrl}
                                                    alt="Payment receipt"
                                                    className="h-full w-full object-contain"
                                                />
                                                <span className="absolute inset-x-0 bottom-0 bg-(--be-tooltip)/80 py-2 text-center text-[12.5px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                                                    Click to enlarge
                                                </span>
                                            </button>
                                        ) : (
                                            <div className="flex h-80 w-full shrink-0 items-center justify-center rounded-xl border border-dashed border-(--be-border-strong) bg-(--be-surface-muted) text-xs text-(--be-text-muted) sm:w-72">
                                                Image unavailable
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <ReceiptDetails receipt={receipt} />
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="panel flex items-center gap-4">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-(--be-border-subtle) text-[12px] font-bold uppercase text-(--be-text-muted)">
                                    Image
                                </div>
                                <div>
                                    <p className="m-0 text-sm font-semibold text-(--be-text-primary)">
                                        {receiptsFailed ? "Couldn’t load receipt images" : "No receipt images yet"}
                                    </p>
                                    <p className="mb-0 mt-1 text-xs text-(--be-text-muted)">
                                        {receiptsFailed
                                            ? "Reload the page to try again."
                                            : "Receipt images linked to this bill will appear here."}
                                    </p>
                                </div>
                            </div>
                        )}
                    </section>
                </div>

                <section className="panel">
                    <h2 className="m-0 text-lg font-semibold text-(--be-text-primary)">Record a payment</h2>
                    <p className="mb-5 mt-1 text-xs text-(--be-text-muted)">Only record money already received.</p>

                    <div className="mb-4 rounded-lg bg-(--be-surface-subtle) p-3.5">
                        <p className="m-0 text-xs text-(--be-text-muted)">Linked bill {billNumber(bill.billingMonth, bill.roomNumber)}</p>
                        <p className="mb-0 mt-1 text-sm font-semibold text-(--be-text-primary)">
                            {bill.tenantName}, Room {bill.roomNumber ?? "—"}
                        </p>
                    </div>

                    <form className="grid gap-4" onSubmit={handleSubmit}>
                        <Input
                            id="payment-amount"
                            label="Amount received"
                            hint={fullyPaid
                                ? "This bill is fully paid."
                                : `Maximum: ${money(bill.outstandingBalance)} outstanding`}
                            aria-invalid={errorField === "amount"}
                            aria-describedby={errorField === "amount" ? "payment-error" : undefined}
                            type="number"
                            min="0.01"
                            step="0.01"
                            max={bill.outstandingBalance}
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            placeholder="₱ 0.00"
                            disabled={fullyPaid}
                            required
                        />

                        <Input
                            id="payment-date"
                            label="Payment date"
                            aria-invalid={errorField === "date"}
                            aria-describedby={errorField === "date" ? "payment-error" : undefined}
                            type="date"
                            value={paymentDate}
                            max={manilaToday()}
                            onChange={(event) => setPaymentDate(event.target.value)}
                            disabled={fullyPaid}
                            required
                        />

                        <div className="border-t border-(--be-border-subtle) pt-4">
                            <div className="flex justify-between gap-3 text-sm text-(--be-text-muted)">
                                <span>Current balance</span>
                                <strong className="text-(--be-text-primary)">{money(bill.outstandingBalance)}</strong>
                            </div>
                        </div>

                        <Button size="lg" type="submit" disabled={saving || refreshing || fullyPaid}>
                            {!saving && <Check size={15} aria-hidden="true" />}
                            {saving ? "Recording…" : "Save payment record"}
                        </Button>
                        <Link href={backHref} className={buttonClass({ variant: "secondary", size: "lg" })}>
                            Cancel
                        </Link>
                        <p className="mb-0 text-[12.5px] leading-relaxed text-(--be-text-muted)">
                            This is an unsaved entry. The bill balance changes only after you save the payment record.
                        </p>
                    </form>
                </section>
            </div>

            {/* Full receipt pop-up */}
            {previewReceipt?.receiptUrl && (
                <dialog
                    ref={dialogRef}
                    aria-labelledby="receipt-dialog-title"
                    className="receipt-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-2xl border-0 bg-transparent p-0 backdrop:bg-(--be-tooltip)/70"
                    onClose={handlePreviewClosed}
                    onClick={(event) => {
                        // A click on the dialog element itself is a click on the backdrop.
                        if(event.target === event.currentTarget) event.currentTarget.close();
                    }}
                >
                    <div className="relative flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl bg-white lg:flex-row">
                        <button
                            ref={closeButtonRef}
                            type="button"
                            aria-label="Close receipt"
                            onClick={() => dialogRef.current?.close()}
                            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-base font-semibold text-(--be-text-primary) shadow-lg hover:bg-(--be-surface-subtle)"
                        >
                            <span aria-hidden="true">✕</span>
                        </button>

                        <div className="flex min-h-0 flex-1 items-center justify-center bg-(--be-surface-muted) p-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={previewReceipt.receiptUrl}
                                alt="Payment receipt, full size"
                                className="max-h-[80vh] w-auto max-w-full object-contain"
                            />
                        </div>

                        <aside className="w-full shrink-0 overflow-y-auto p-6 lg:w-80">
                            <h2 id="receipt-dialog-title" className="mb-5 mt-0 text-base font-semibold text-(--be-text-primary)">
                                Receipt details
                            </h2>
                            <ReceiptDetails receipt={previewReceipt} />
                        </aside>
                    </div>
                </dialog>
            )}
        </div>
    );
}
