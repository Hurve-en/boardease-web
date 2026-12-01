import type { DashboardData } from "@/lib/dashboard";
import styles from "./dashboard.module.css";
import { peso, firstName, dayLabel, shortMonthLabel } from "./chart-format";

const PAY_MAX = 82;

export default function PaymentBars({ payments }: { payments: DashboardData["recentPayments"] }) {
	if (payments.length === 0) {
		return (
			<div className={`${styles.empty} ${styles.payEmpty}`}>
				<strong>No payments recorded yet</strong>
				<span>Payments will show here as you record them.</span>
			</div>
		);
	}

	const ordered = [...payments].reverse();
	const max = Math.max(...ordered.map((payment) => Number(payment.amount) || 0), 1);
	const latest = ordered.length - 1;

	return (
		<div className={styles.payChart} style={{ gridTemplateColumns: `repeat(${ordered.length}, minmax(0, 1fr))` }}>
			{ordered.map((payment, index) => {
				const value = Number(payment.amount) || 0;
				const isLatest = index === latest;
				const height = Math.max((value / max) * PAY_MAX, 3);
				return (
					<div
						key={payment.paymentId}
						className={`${styles.payColumn} ${isLatest ? styles.payLatest : ""}`}
						role="img"
						tabIndex={0}
						aria-label={`${payment.tenantName} paid ${peso(value)} on ${dayLabel(payment.paymentDate)} for the ${shortMonthLabel(payment.billingMonth)} bill${isLatest ? ", latest payment" : ""}`}
					>
						<span className={styles.tooltip} aria-hidden="true">
							<strong>{payment.tenantName}</strong>
							{peso(value)} on {dayLabel(payment.paymentDate)}
							<br />
							For the {shortMonthLabel(payment.billingMonth)} bill
						</span>
						<div className={styles.payArea}>
							{isLatest && (
								<span className={styles.payValue} style={{ bottom: `calc(${height}% + 6px)` }}>
									{peso(value)}
								</span>
							)}
							<span className={styles.payBar} style={{ height: `${height}%` }} />
						</div>
						<span className={styles.payLabel}>{firstName(payment.tenantName)}</span>
					</div>
				);
			})}
		</div>
	);
}
