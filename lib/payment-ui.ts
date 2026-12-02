// Change this if your payments page lives at a different route.
export const PAYMENTS_PATH = "/payments";

export type Bill = {
    billId: string;
    tenantName: string;
    roomNumber: string | null;
    billingMonth: string;
    totalAmount: string;
    outstandingBalance: string;
    dueDate: string;
    status: "paid" | "partial" | "unpaid";
};

export type Receipt = {
    submissionId: string;
    status: string;
    amount: string;
    referenceNumber: string | null;
    receiptUrl: string | null;
    submittedAt: string | null;
    reviewedAt: string | null;
    reviewNote: string | null;
    tenantFirstName: string | null;
    tenantLastName: string | null;
};
