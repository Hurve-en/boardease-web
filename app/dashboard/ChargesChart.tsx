import type { DashboardData } from "@/lib/dashboard";
import styles from "./dashboard.module.css";
import { peso, firstName } from "./chart-format";
import { BAR_FRAC, getChargeSeries, LAYERS } from "./charge-series";

export default function ChargesChart({ ledger }: { ledger: DashboardData["ledger"] }) {
	if (ledger.length === 0) {
		return (
			<div className={`${styles.empty} ${styles.chartEmpty}`}>
				<strong>No bills this month yet</strong>
				<span>Each tenant&apos;s bill will appear here once it&apos;s created.</span>
			</div>
		);
	}

	const { columns, bands } = getChargeSeries(ledger);
	const count = columns.length;
	const grid = { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` };
	const barBox = { left: `${((1 - BAR_FRAC) / 2) * 100}%`, width: `${BAR_FRAC * 100}%` };

	return (
		<div className={styles.chartArea}>
			<div className={styles.chartScroll}>
				<div className={styles.chartInner} style={{ minWidth: count * 58, maxWidth: count * 150 }}>
					<div className={styles.plot}>
						<svg className={styles.bands} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
							{bands.map((band) => (
								<path key={band.key} d={band.d} className={band.className} />
							))}
						</svg>
						<div className={styles.columns} style={grid}>
							{columns.map(({ bill, values, spans, top, total }) => (
								<div
									key={bill.billId}
									className={styles.column}
									role="img"
									tabIndex={0}
									aria-label={`${bill.tenantName}, ${bill.roomNumber ? `room ${bill.roomNumber}` : "no room"}: ${peso(total)} billed. Rent ${peso(values.rent)}, electricity ${peso(values.electric)}, water ${peso(values.water)}.`}
								>
									<span className={styles.tooltip} aria-hidden="true">
										<strong>{bill.tenantName}</strong>
										{bill.roomNumber ? `Room ${bill.roomNumber}` : "No room assigned"}
										<br />
										Rent {peso(values.rent)}
										<br />
										Electricity {peso(values.electric)}
										<br />
										Water {peso(values.water)}
									</span>
									<span className={styles.barValue} style={{ bottom: `calc(${100 - top}% + 6px)` }}>
										{peso(total)}
									</span>
									<span className={styles.stackMarks} aria-hidden="true">
										{LAYERS.map((layer) => {
											const span = spans[layer.key];
											return span ? (
												<span
													key={layer.key}
													className={`${styles.segment} ${layer.className}`}
													style={{ ...barBox, top: `${span[0]}%`, height: `${span[1] - span[0]}%` }}
												/>
											) : null;
										})}
									</span>
								</div>
							))}
						</div>
					</div>
					<div className={styles.columnLabels} style={grid}>
						{columns.map(({ bill }) => (
							<span key={bill.billId} title={bill.roomNumber ? `${bill.tenantName}, Room ${bill.roomNumber}` : bill.tenantName}>
								{firstName(bill.tenantName)}
							</span>
						))}
					</div>
				</div>
			</div>
			<div className={styles.chartLegend} aria-hidden="true">
				{LAYERS.map((layer) => (
					<span key={layer.key}>
						<i className={`${styles.swatch} ${layer.className}`} />
						{layer.label}
					</span>
				))}
			</div>
		</div>
	);
}
