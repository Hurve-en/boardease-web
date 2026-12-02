import styles from "./dashboard.module.css";

const PARTIAL_HATCH_ID = "dashboard-partial-hatch";

export default function StatusGauge({ paid, partial, unpaid }: { paid: number; partial: number; unpaid: number }) {
	const total = paid + partial + unpaid;
	const parts = [
		{ key: "paid", label: "paid", value: paid, color: "var(--be-success-text)" },
		{ key: "partial", label: "partial", value: partial, color: `url(#${PARTIAL_HATCH_ID})` },
		{ key: "unpaid", label: "unpaid", value: unpaid, color: "var(--be-danger-text)" },
	];

	const visible = parts.filter(part => part.value > 0).length;
	const gap = visible > 1 ? 1 : 0;
	const usable = 100 - gap * (visible - 1);
	let start = 0;
	const arc = "M 26 110 A 84 84 0 0 1 194 110";

	return (
		<div className={styles.gauge} role="img" aria-label={`${paid} paid, ${partial} partial and ${unpaid} unpaid bills`}>
			<svg viewBox="0 0 220 116" aria-hidden="true">
				<defs>
					<pattern id={PARTIAL_HATCH_ID} patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
						<rect width="5" height="5" fill="var(--be-warning-text)" />
						<rect width="1.6" height="5" fill="var(--be-warning-surface)" />
					</pattern>
				</defs>
				<path d={arc} fill="none" stroke="var(--be-surface-subtle)" strokeWidth="34" pathLength={100} />
				{total > 0 &&
					parts.map((part) => {
						const length = (part.value / total) * usable;
						const segment = (
							<path
								key={part.key}
								className={styles.gaugeSegment}
								d={arc}
								fill="none"
								stroke={part.color}
								strokeWidth="34"
								pathLength={100}
								strokeDasharray={`${length} 100`}
								strokeDashoffset={-start}
							>
								<title>{`${part.value} ${part.label}`}</title>
							</path>
						);
						if (part.value > 0) start += length + gap;
						return segment;
					})}
				{total > 0 && <path className={styles.gaugeCover} d={arc} fill="none"
					stroke="var(--be-surface-subtle)" strokeWidth="35" pathLength={100}
					strokeDasharray="100 100" strokeDashoffset="-100" />}
			</svg>
			<div className={styles.gaugeCenter}>
				{total > 0 ? (
					<>
						<strong>
							{paid}
							<span> / {total}</span>
						</strong>
						<span>fully paid</span>
					</>
				) : (
					<span>No bills yet</span>
				)}
			</div>
		</div>
	);
}
