"use client";

import {useMemo, useState, useTransition} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {
	ArrowRight,
	Clock3,
	Plus,
	ReceiptText,
	RefreshCw,
	Search,
	Wallet,
} from "lucide-react";
import {billNumber} from "@/lib/bill-math";
import TableSkeletonRows from "@/app/components/dashboard/TableSkeletonRows";
import StatSkeletonCards from "@/app/components/dashboard/StatSkeletonCards";
import {buttonClass} from "@/app/components/ui/button-class";
import StatCard from "@/app/components/ui/StatCard";
import MonthPicker from "@/app/components/MonthPicker";

type BillStatus = "paid" | "partial" | "unpaid";
export type Bill = {
	billId: string;
	tenantName: string;
	roomNumber: string | null;
	billingMonth: string; // "2026-10-01"
	totalAmount: string;
	outstandingBalance: string;
	dueDate: string; // "2026-10-10"
	status: BillStatus;
};
export type Summary = {
	totalBilled: string;
	totalCollected: string;
	totalOutstanding: string;
};
type Filter = "all" | BillStatus;

const money = (value: string | number) =>
	new Intl.NumberFormat("en-PH", {style: "currency", currency: "PHP"}).format(
		Number(value) || 0,
	);

const shortDate = (iso: string) =>
	new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${iso}T00:00:00Z`));

const monthLabel = (month: string) =>
	new Intl.DateTimeFormat("en-GB", {
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${month}-01T00:00:00Z`));

// The month's bills are loaded on the server (?month=YYYY-MM); filtering and
// search stay on the client, and Refresh re-renders the server page.
export default function BillsClient({
	month,
	bills,
	summary,
	error,
}: {
	month: string;
	bills: Bill[];
	summary: Summary;
	error: string;
}) {
	const router = useRouter();
	const [loading, startRefresh] = useTransition();
	const [filter, setFilter] = useState<Filter>("all");
	const [query, setQuery] = useState("");
	const loadBills = () => startRefresh(() => router.refresh());

	const counts = useMemo(
		() => ({
			all: bills.length,
			unpaid: bills.filter((b) => b.status === "unpaid").length,
			partial: bills.filter((b) => b.status === "partial").length,
			paid: bills.filter((b) => b.status === "paid").length,
		}),
		[bills],
	);

	const visibleBills = useMemo(
		() =>
			bills.filter(
				(b) =>
					(filter === "all" || b.status === filter) &&
					`${b.tenantName} ${billNumber(b.billingMonth, b.roomNumber)}`
						.toLowerCase()
						.includes(query.toLowerCase()),
			),
		[bills, filter, query],
	);

	const earliestDue = bills.map((b) => b.dueDate).sort()[0];

	return (
		<div className="dashboard-content rooms-content">
			<section className="rooms-heading">
				<div>
					<h1>Monthly bills</h1>
				</div>
				<div className="heading-actions">
					<MonthPicker month={month} />
					<Link className={buttonClass()} href="/monthly-bills/new">
						<Plus size={16} /> Create monthly bill
					</Link>
				</div>
			</section>

			{loading ? <StatSkeletonCards count={3} /> : (
				<section className="room-stat-grid" aria-label={`${monthLabel(month)} summary`}>
					<StatCard icon={ReceiptText} label="Total billed" value={money(summary.totalBilled)} />
					<StatCard icon={Wallet} label="Collected" value={money(summary.totalCollected)} />
					<StatCard icon={Clock3} label="Outstanding" value={money(summary.totalOutstanding)} />
				</section>
			)}

			<section className="room-list-panel panel">
				<div className="room-list-header bills-toolbar">
					<div className="filter-chips" role="group" aria-label="Filter by status">
						{(["all", "unpaid", "partial", "paid"] as const).map((key) => (
							<button
								key={key}
								type="button"
								aria-pressed={filter === key}
								onClick={() => setFilter(key)}
								className={`filter-chip${filter === key ? " is-active" : ""}`}>
								{key === "all" ? "All bills" : key.charAt(0).toUpperCase() + key.slice(1)}
								<span>{counts[key]}</span>
							</button>
						))}
					</div>
					<div className="room-tools">
						{earliestDue && (
							<span className="toolbar-meta">
								{bills.length} {bills.length === 1 ? "bill" : "bills"}, due {shortDate(earliestDue)}
							</span>
						)}
						<label className="search-field">
							<Search size={15} />
							<input
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder="Search tenant or bill"
								aria-label="Search tenant or bill number"
							/>
						</label>
						<button
							className="refresh-button"
							onClick={loadBills}
							disabled={loading}
							aria-label="Refresh bills">
							<RefreshCw size={15} />
						</button>
					</div>
				</div>

{loading ? (
					<div className="rooms-table-wrap" aria-busy="true">
						<table className="rooms-table" aria-label="Bills loading">
							<thead><tr><th>Bill / tenant</th><th>Room</th><th>Total bill</th><th>Outstanding</th><th>Due date</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
							<tbody><TableSkeletonRows columns={7} /></tbody>
						</table>
					</div>
				) : error ? (
					<div className="room-state">
						<strong>Couldn’t load bills</strong>
						<span>{error}</span>
						<button className="text-button" onClick={loadBills}>
							Try again
						</button>
					</div>
				) : visibleBills.length === 0 ? (
					<div className="room-state">
						<span className="empty-icon">
							<ReceiptText size={19} />
						</span>
						<strong>
							{bills.length === 0
								? `No bills for ${monthLabel(month)}`
								: "No bills match"}
						</strong>
						<span>
							{bills.length === 0
								? "Create a monthly bill to start tracking payments."
								: "Try another status, tenant or bill number."}
						</span>
					</div>
				) : (
					<div className="rooms-table-wrap">
						<table className="rooms-table">
							<caption className="sr-only">Bills for {monthLabel(month)}</caption>
							<thead>
								<tr>
									<th>Bill / tenant</th>
									<th>Room</th>
									<th>Total bill</th>
									<th>Outstanding</th>
									<th>Due date</th>
									<th>Status</th>
									<th>
										<span className="sr-only">Actions</span>
									</th>
								</tr>
							</thead>
							<tbody>
								{visibleBills.map((bill) => (
									<tr key={bill.billId}>
										<td>
											<strong className="room-number">
												{billNumber(bill.billingMonth, bill.roomNumber)}
											</strong>
											<span className="block text-xs text-(--be-text-muted)">
												{bill.tenantName}
											</span>
										</td>
										<td data-label="Room">
											{bill.roomNumber ?? <span className="muted-cell">—</span>}
										</td>
										<td data-label="Total bill" className="room-money">{money(bill.totalAmount)}</td>
										<td data-label="Outstanding" className="room-money">
											{money(bill.outstandingBalance)}
										</td>
										<td data-label="Due date">{shortDate(bill.dueDate)}</td>
										<td data-label="Status">
											<span
												className={`be-badge is-${bill.status}`}>
												{bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
											</span>
										</td>
										<td>
											<Link
												className="detail-button"
												href={`/monthly-bills/${bill.billId}`}>
												View
												<span className="sr-only">
													{" "}bill {billNumber(bill.billingMonth, bill.roomNumber)}, {bill.tenantName}
												</span>
												<ArrowRight size={14} aria-hidden="true" />
											</Link>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</section>

			<p role="status" className="mt-4 text-xs text-(--be-text-muted)">
				{loading
					? "Loading bills…"
					: `Showing ${visibleBills.length} of ${bills.length} bills for ${monthLabel(month)}`}
			</p>
		</div>
	);
}
