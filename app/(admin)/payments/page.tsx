import { verifyAdmin } from "@/lib/dal";
import { getPaymentsOverview } from "@/lib/payment";
import { getBillsForMonth } from "@/lib/billing";
import { resolveMonth } from "@/lib/payment-ui";
import PaymentsOverview from "./PaymentsOverview";
import PaymentRoomList from "./record-payment-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentPage({
    searchParams,
}: {
    searchParams: Promise<{ month?: string }>;
}){
    await verifyAdmin();
    const month = resolveMonth((await searchParams).month);
    const [{ received, pending, receivedTotal }, { bills }] = await Promise.all([
        getPaymentsOverview(month),
        getBillsForMonth(`${month}-01`),
    ]);

    return(
        <>
            <PaymentsOverview month={month} received={received} receivedTotal={receivedTotal} pending={pending}>
                <PaymentRoomList key={month} month={month} bills={bills} />
            </PaymentsOverview>
        </>
    );
}
