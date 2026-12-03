import type { DashboardData } from "@/lib/dashboard";
import {
	ChartColumn,
	ChartPie,
	CircleAlert,
	Clock3,
	DoorOpen,
	FilePlus2,
	HandCoins,
	Receipt,
	Wallet,
	type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import ChargesChart from "./ChargesChart";
import PaymentBars from "./PaymentBars";
import StatusGauge from "./StatusGauge";
import { amount, peso, monthLabel, dayLabel } from "./chart-format";
import MonthPicker from "@/app/components/MonthPicker";
import Badge from "@/app/components/ui/Badge";
import { buttonClass } from "@/app/components/ui/button-class";
import StatCard from "@/app/components/ui/StatCard";
import styles from "./dashboard.module.css";

function Money({ value }: { value: string | number }) {
	return (
		<>
			<small>₱</small>
			{amount(value)}
		</>
	);
}

const initials = (name: string) =>
	name
		.split(" ")
		.filter(Boolean)
		.map((part) => part[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();

const percent = (part: number, whole: number) => (whole > 0 ? Math.min(100, (part / whole) * 100) : 0);

const STATUS_LABEL = { paid: "Paid", partial: "Partial", unpaid: "Unpaid" } as const;


function CardTitle({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
	return (
		<div className={styles.cardTitle}>
			<Icon size={15} strokeWidth={1.8} aria-hidden="true" />
			<h2>{children}</h2>
		</div>
	);
}

type DashboardViewProps = {
	data: DashboardData;
	displayName: string;
};

export default function DashboardView({ data, displayName }: DashboardViewProps) {
	const { billing, rooms, overdue, recentPayments, ledger } = data;
	const currentMonth = monthLabel(billing.month);

	const billCount = billing.paidCount + billing.partialCount + billing.unpaidCount;
	const hasBills = billCount > 0;
	const openBills = billing.partialCount + billing.unpaidCount;
	const collectionRate = percent(Number(billing.totalCollected), Number(billing.totalBilled));
	const occupancyRate = percent(rooms.occupied, rooms.total);
	const latestPayment = recentPayments[0];
	const byBalance = [...ledger].sort((a, b) => Number(b.outstandingBalance) - Number(a.outstandingBalance));

	return (
		<div className={styles.page}>
				<header className={styles.header}>
					<div>
						<h1>Dashboard</h1>
						<p className={styles.srOnly}>
							Signed in as {displayName}. Showing Maple House for {currentMonth}.
						</p>
					</div>
					<div className={styles.headerActions}>
						<MonthPicker month={billing.month.slice(0, 7)} />
						<Link className={buttonClass()} href="/monthly-bills/new">
							<FilePlus2 size={14} aria-hidden="true" />
							Create monthly bill
						</Link>
					</div>
				</header>

				<section className={styles.statGrid} aria-label="Monthly overview">
					<StatCard
						icon={Receipt}
						label="Total billed"
						hint="Sum of every bill issued for this month"
						value={<Money value={billing.totalBilled} />}>
						<Badge tone="neutral">
							{billCount} {billCount === 1 ? "bill" : "bills"}
						</Badge>
					</StatCard>

					<StatCard
						icon={Wallet}
						label="Collected"
						hint="Payments recorded against this month's bills"
						value={<Money value={billing.totalCollected} />}>
						{hasBills && (
							<Badge tone={collectionRate >= 100 ? "success" : "neutral"}>{collectionRate.toFixed(1)}%</Badge>
						)}
					</StatCard>

					<StatCard
						icon={Clock3}
						label="Outstanding"
						hint="What tenants still owe on this month's bills"
						value={<Money value={billing.totalOutstanding} />}>
						{hasBills && (
							<Badge tone={openBills ? "danger" : "success"}>{openBills ? `${openBills} open` : "Settled"}</Badge>
						)}
					</StatCard>

					<StatCard
						icon={DoorOpen}
						label="Room occupancy"
						hint="Rooms with an active tenant assignment"
						value={
							<>
								{rooms.occupied}
								<small> / {rooms.total} rooms</small>
							</>
						}>
						{rooms.total > 0 && <Badge tone="neutral">{Math.round(occupancyRate)}%</Badge>}
					</StatCard>
				</section>

				<section className={styles.rowWide}>
					<article className={styles.card}>
						<div className={styles.cardHeader}>
							<CardTitle icon={ChartColumn}>Billing overview</CardTitle>
							<span className={styles.cardMeta}>{currentMonth}</span>
						</div>
						{hasBills && (
							<>
								<p className={`${styles.figure} ${styles.figureLarge}`}>
									<Money value={billing.totalBilled} />
								</p>
								<p className={styles.figureMeta}>
									<Badge tone={collectionRate >= 100 ? "success" : "neutral"}>
										{collectionRate.toFixed(1)}% collected
									</Badge>
									{peso(billing.totalCollected)} received so far
								</p>
							</>
						)}
						<ChargesChart key={billing.month} ledger={ledger} />
					</article>

					<article className={styles.card}>
						<div className={styles.cardHeader}>
							<CardTitle icon={HandCoins}>Recent payments</CardTitle>
							<Link className={styles.textLink} href="/payments">
								See all
							</Link>
						</div>
						{latestPayment && (
							<>
								<p className={`${styles.figure} ${styles.figureLarge}`}>
									<Money value={latestPayment.amount} />
								</p>
								<p className={styles.figureMeta}>
									<Badge tone="success">Latest</Badge>
									from {latestPayment.tenantName} on {dayLabel(latestPayment.paymentDate)}
								</p>
							</>
						)}
						<PaymentBars payments={recentPayments} />
					</article>
				</section>

				<section className={styles.rowWideRight}>
					<article className={styles.card}>
						<div className={styles.cardHeader}>
							<CardTitle icon={ChartPie}>Bill status</CardTitle>
							<span className={styles.cardMeta}>{currentMonth}</span>
						</div>
						<div className={styles.statusFigures}>
							<div className={`${styles.statusFigure} ${styles.statusPaid}`}>
								<span>Paid</span>
								<strong>{billing.paidCount}</strong>
							</div>
							<div className={`${styles.statusFigure} ${styles.statusPartial}`}>
								<span>Partial</span>
								<strong>{billing.partialCount}</strong>
							</div>
							<div className={`${styles.statusFigure} ${styles.statusUnpaid}`}>
								<span>Unpaid</span>
								<strong>{billing.unpaidCount}</strong>
							</div>
						</div>
						<StatusGauge paid={billing.paidCount} partial={billing.partialCount} unpaid={billing.unpaidCount} />
						{overdue.count > 0 && (
							<p className={styles.overdue}>
								<CircleAlert size={15} aria-hidden="true" />
								{overdue.count} overdue {overdue.count === 1 ? "bill" : "bills"} with {peso(overdue.amount)} still unpaid
							</p>
						)}
					</article>

					<article className={`${styles.card} ${styles.tableCard}`} id="monthly-bills">
						<div className={styles.cardHeader}>
							<CardTitle icon={Receipt}>Balances</CardTitle>
							<div className={styles.cardHeaderEnd}>
								{ledger.length > 0 && (
									<span className={styles.cardMeta}>
										{ledger.length} {ledger.length === 1 ? "bill" : "bills"}
									</span>
								)}
								<Link className={styles.textLink} href="/monthly-bills">
									See all
								</Link>
							</div>
						</div>
						{ledger.length === 0 ? (
							<div className={styles.empty}>
								<strong>No bills for {currentMonth} yet</strong>
								<span>Create this month&apos;s bills to start tracking payments.</span>
								<Link className={styles.textLink} href="/monthly-bills/new">
									Create monthly bill
								</Link>
							</div>
						) : (
							<div className={styles.tableWrap}>
								<table className={styles.table} aria-label={`${currentMonth} bills`}>
									<thead>
										<tr>
											<th>Tenant</th>
											<th className={styles.colTotal}>Room</th>
											<th className={styles.colPaid}>Paid</th>
											<th className={styles.money}>Balance</th>
											<th>Status</th>
										</tr>
									</thead>
									<tbody>
										{byBalance.map((bill) => {
											const total = Number(bill.totalAmount) || 0;
											const outstanding = Number(bill.outstandingBalance) || 0;
											const paidRate = percent(total - outstanding, total);
											return (
												<tr key={bill.billId}>
													<td>
														<div className={styles.tenantCell}>
															<span className={styles.avatar}>{initials(bill.tenantName)}</span>
															<strong>{bill.tenantName}</strong>
														</div>
													</td>
													<td className={`${styles.colTotal} ${styles.moneyMuted}`}>{bill.roomNumber ?? "None"}</td>
													<td className={styles.colPaid}>
														<div className={styles.rate}>
															<div
																className={styles.rateTrack}
																role="progressbar"
																aria-label={`${bill.tenantName} paid`}
																aria-valuenow={Math.round(paidRate)}
																aria-valuemin={0}
																aria-valuemax={100}
															>
																<div className={styles.rateFill} style={{ width: `${paidRate}%` }} />
															</div>
															<span>{Math.round(paidRate)}%</span>
														</div>
													</td>
													<td className={`${styles.money} ${outstanding ? "" : styles.moneyMuted}`}>{peso(outstanding)}</td>
													<td>
														<span className={`be-badge is-${bill.status}`}>{STATUS_LABEL[bill.status]}</span>
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
						)}
					</article>
				</section>
		</div>
	);
}
