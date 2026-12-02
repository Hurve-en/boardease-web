// Calendar helpers shared by server and client code. "Today" is always the day in Manila.

// "YYYY-MM-DD"
export function manilaToday(now = new Date()): string {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Manila",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(now);
}

// "YYYY-MM"
export function currentMonth(now = new Date()): string {
	return manilaToday(now).slice(0, 7);
}

// "YYYY-MM-01", the form bills.billing_month is stored in.
export function billingMonthStart(now = new Date()): string {
	return `${currentMonth(now)}-01`;
}

// Accepts "YYYY-MM" from the URL, otherwise falls back to the current month.
export function resolveMonth(value?: string): string {
	return value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? value : currentMonth();
}

export function dayAfter(value: string): string {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}
