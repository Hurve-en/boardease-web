"use client";

import {useEffect, useMemo, useState} from "react";
import Link from "next/link";
import {
	ArrowRight,
	Clock3,
	Plus,
	ReceiptText,
	RefreshCw,
	Search,
	Wallet,
	type LucideIcon,
} from "lucide-react";
import {billNumber} from "@/lib/bill-math";
import TableSkeletonRows from "@/app/components/dashboard/TableSkeletonRows";
import StatSkeletonCards from "@/app/components/dashboard/StatSkeletonCards";

type BillStatus = "paid" | "partial" | "unpaid";
type Bill = {
	billId: string;
	tenantName: string;
	roomNumber: string | null;
	billingMonth: string; // "2026-10-01"
	totalAmount: string;
	outstandingBalance: string;
	dueDate: string; // "2026-10-10"
	status: BillStatus;
};
type Summary = {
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

const currentMonth = () =>
	new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Manila"})
		.format(new Date())
		.slice(0, 7);

const isMonth = (value: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

export default function BillsClient() {
	const [month, setMonth] = useState(currentMonth);
	const [bills, setBills] = useState<Bill[]>([]);
	const [summary, setSummary] = useState<Summary>({
		totalBilled: "0",
		totalCollected: "0",
		totalOutstanding: "0",
	});
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [filter, setFilter] = useState<Filter>("all");
	const [query, setQuery] = useState("");

	const [reloadKey, setReloadKey] = useState(0);
	const loadBills = () => setReloadKey((key) => key + 1);

	useEffect(() => {
		// Abort the previous month's request so a slow response can't overwrite a newer month.
		const controller = new AbortController();

		async function load() {
			setLoading(true);
			setError("");
			try {
				const response = await fetch(`/api/bills?month=${month}`, {
					cache: "no-store",
					signal: controller.signal,
				});
				const data = await response.json();
				if (!response.ok) throw new Error(data.error || "Unable to load bills.");
				if (controller.signal.aborted) return;
				setBills(data.bills ?? []);
				setSummary(
					data.summary ?? {
						totalBilled: "0",
						totalCollected: "0",
						totalOutstanding: "0",
					},
				);
			} catch (cause) {
				if (controller.signal.aborted) return;
				setError(
					cause instanceof Error ? cause.message : "Unable to load bills.",
				);
			} finally {
				if (!controller.signal.aborted) setLoading(false);
			}
		}

		void load();
		return () => controller.abort();
	}, [month, reloadKey]);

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
					<label className="month-picker">
						<input
							type="month"
							value={month}
							max="9999-12"
							onChange={(event) =>
								isMonth(event.target.value) && setMonth(event.target.value)
							}
							aria-label="Billing month"
						/>
					</label>
					<Link className="create-action" href="/monthly-bills/new">
						<Plus size={16} /> Create monthly bill
					</Link>
				</div>
			</section>

			{loading ? <StatSkeletonCards count={3} /> : (
				<section className="room-stat-grid" aria-label={`${monthLabel(month)} summary`}>
					<SummaryFigure icon={ReceiptText} tone="brown" label="Total billed" value={money(summary.totalBilled)} />
					<SummaryFigure icon={Wallet} tone="green" label="Collected" value={money(summary.totalCollected)} />
					<SummaryFigure icon={Clock3} tone="sand" label="Outstanding" value={money(summary.totalOutstanding)} />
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
							onClick={() => void loadBills()}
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
						<button className="text-button" onClick={() => void loadBills()}>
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

function SummaryFigure({
	icon: Icon,
	tone,
	label,
	value,
}: {
	icon: LucideIcon;
	tone: string;
	label: string;
	value: string;
}) {
	return (
		<article className="room-stat-card">
			<div className={`room-stat-icon ${tone}`}>
				<Icon size={16} aria-hidden="true" />
			</div>
			<div>
				<span>{label}</span>
				<strong>{value}</strong>
			</div>
		</article>
	);
}

