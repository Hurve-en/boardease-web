import { verifyAdmin } from "@/lib/dal";
import { getDashboardData } from "@/lib/dashboard";
import { resolveMonth } from "@/lib/payment-ui";
import { getAdminDisplayName } from "@/lib/admin-account";
import DashboardView from "./DashboardView";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
	const admin = await verifyAdmin();
	const month = resolveMonth((await searchParams).month);
	const [data, displayName] = await Promise.all([
		getDashboardData(`${month}-01`),
		getAdminDisplayName(admin),
	]);

	return <DashboardView data={data} displayName={displayName} />;
}
