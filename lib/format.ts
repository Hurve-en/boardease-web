// Display formatting shared by server and client code.

export const money = (value: string | number) =>
	new Intl.NumberFormat("en-PH", {style: "currency", currency: "PHP"}).format(
		Number(value) || 0,
	);

// "October 2026" from "2026-10" or any date in that month.
export const monthLabel = (value: string) =>
	new Intl.DateTimeFormat("en-GB", {
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${value.slice(0, 7)}-01T00:00:00Z`));

// e.g. "05 Oct 2026, 2:35 PM" in Manila time.
export const dateTime = (value: string | null | undefined) => {
	if (!value) return "—";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "—";

	return new Intl.DateTimeFormat("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
		timeZone: "Asia/Manila",
	}).format(date);
};

export const initials = (name: string) =>
	name
		.split(" ")
		.filter(Boolean)
		.map((part) => part[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();

// Badge classes for bill and payment-proof statuses.
export const statusClass = (status: string) => `be-badge is-${status}`;

const STATUS_LABELS: Record<string, string> = {
	paid: "Paid",
	partial: "Partial",
	unpaid: "Unpaid",
	pending: "Pending review",
	approved: "Approved",
	needs_update: "Needs update",
};

export const statusLabel = (status: string) => STATUS_LABELS[status] ?? status;
