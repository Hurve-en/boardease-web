import DashboardShell from "@/app/components/dashboard/DashboardShell";
import {verifyAdmin} from "@/lib/dal";
import BillsClient from "./bills-client";
import type {Metadata} from "next";

export const metadata: Metadata = {title: "Monthly bills"};

export default async function MonthlyBillsPage() {
	await verifyAdmin();
	return (
		<DashboardShell section="MONTHLY BILLS">
			<BillsClient />
		</DashboardShell>
	);
}
