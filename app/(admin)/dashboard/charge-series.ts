import type { DashboardData } from "@/lib/dashboard";
import styles from "./dashboard.module.css";

const MAX_STACK = 80;
const SEGMENT_GAP = 2.2;
export const BAR_FRAC = 0.5;

export const LAYERS = [
	{ key: "rent", label: "Rent", className: styles.layerRent, bandClass: styles.bandRent },
	{ key: "electric", label: "Electricity", className: styles.layerElectric, bandClass: styles.bandElectric },
	{ key: "water", label: "Water", className: styles.layerWater, bandClass: styles.bandWater },
] as const;

type LayerKey = (typeof LAYERS)[number]["key"];
type Span = [top: number, bottom: number];

function bandPath(x1: number, a: Span, x2: number, b: Span) {
	const mid = (x1 + x2) / 2;
	return [
		`M ${x1} ${a[0]}`,
		`C ${mid} ${a[0]}, ${mid} ${b[0]}, ${x2} ${b[0]}`,
		`L ${x2} ${b[1]}`,
		`C ${mid} ${b[1]}, ${mid} ${a[1]}, ${x1} ${a[1]}`,
		"Z",
	].join(" ");
}

export function getChargeSeries(ledger: DashboardData["ledger"]) {
	const max = Math.max(...ledger.map((bill) => Number(bill.totalAmount) || 0), 1);
	const count = ledger.length;

	const columns = ledger.map((bill) => {
		const values: Record<LayerKey, number> = {
			rent: Number(bill.rentAmount) || 0,
			electric: Number(bill.electricCharge) || 0,
			water: Number(bill.waterCharge) || 0,
		};
		let cursor = 100;
		const spans = {} as Record<LayerKey, Span | null>;
		for (const layer of LAYERS) {
			const value = values[layer.key];
			if (value <= 0) {
				spans[layer.key] = null;
				continue;
			}
			const height = Math.max((value / max) * MAX_STACK, 1.6);
			spans[layer.key] = [cursor - height, cursor];
			cursor -= height + SEGMENT_GAP;
		}
		return { bill, values, spans, top: cursor + SEGMENT_GAP, total: Number(bill.totalAmount) || 0 };
	});

	const left = (i: number) => ((i + (1 - BAR_FRAC) / 2) / count) * 100;
	const right = (i: number) => ((i + (1 + BAR_FRAC) / 2) / count) * 100;

	const bands: { key: string; d: string; className: string }[] = [];
	for (let i = 0; i < count - 1; i++) {
		for (const layer of LAYERS) {
			const a = columns[i].spans[layer.key];
			const b = columns[i + 1].spans[layer.key];
			if (!a && !b) continue;
			const from: Span = a ?? [b![1], b![1]];
			const to: Span = b ?? [a![1], a![1]];
			bands.push({ key: `${i}-${layer.key}`, className: layer.bandClass, d: bandPath(right(i), from, left(i + 1), to) });
		}
	}

	return { columns, bands };
}
