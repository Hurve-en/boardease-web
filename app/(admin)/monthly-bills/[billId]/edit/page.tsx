import {notFound} from "next/navigation";
import {z} from "zod";
import {verifyAdmin} from "@/lib/dal";
import {getBillDetails} from "@/lib/billing";
import EditBillForm from "./EditBillForm";
import type {Metadata} from "next";
import {toCents} from "@/lib/bill-math";

export const metadata: Metadata = {title: "Edit bill"};

export default async function EditBillPage(
	props: PageProps<"/monthly-bills/[billId]/edit">,
) {
	await verifyAdmin();

	const {billId} = await props.params;
	if (!z.uuid().safeParse(billId).success) notFound();

	const details = await getBillDetails(billId);
	if (!details) notFound();

	const {bill, payments} = details;
	const paidCents = payments.reduce(
		(sum, p) => sum + toCents(Number(p.amount)),
		0,
	);

	return (
		<>
			<EditBillForm
				bill={{
					billId: bill.billId,
					tenantName: bill.tenantName,
					roomNumber: bill.roomNumber,
					billingMonth: bill.billingMonth,
					dueDate: bill.dueDate,
					rentAmount: bill.rentAmount,
					electricCharge: bill.electricCharge,
					waterCharge: bill.waterCharge,
				}}
				paid={(paidCents / 100).toFixed(2)}
			/>
		</>
	);
}
