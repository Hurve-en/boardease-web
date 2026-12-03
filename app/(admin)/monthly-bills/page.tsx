import {verifyAdmin} from "@/lib/dal";
import {getBillsForMonth} from "@/lib/billing";
import {resolveMonth} from "@/lib/payment-ui";
import BillsClient, {type Bill, type Summary} from "./bills-client";
import type {Metadata} from "next";

export const metadata: Metadata = {title: "Monthly bills"};

export default async function MonthlyBillsPage({searchParams}: {searchParams: Promise<{month?: string}>}) {
	await verifyAdmin();
	const month = resolveMonth((await searchParams).month);

	let bills: Bill[] = [];
	let summary: Summary = {totalBilled: "0", totalCollected: "0", totalOutstanding: "0"};
	let error = "";
	try {
		({bills, summary} = await getBillsForMonth(`${month}-01`));
	} catch (cause) {
		console.error("LOAD MONTHLY BILLS ERROR:", cause);
		error = "Unable to load bills.";
	}

	return <BillsClient month={month} bills={bills} summary={summary} error={error} />;
}
