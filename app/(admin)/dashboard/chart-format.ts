export { money as peso, monthLabel } from "@/lib/format";

const timeZone = "Asia/Manila";

const currencyAmount = new Intl.NumberFormat("en-PH", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});
const shortMonth = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone });

const fromDateOnly = (value: string) => new Date(`${value}T00:00:00+08:00`);

export const amount = (value: string | number) => currencyAmount.format(Number(value) || 0);
export const shortMonthLabel = (value: string) => shortMonth.format(fromDateOnly(value));
export const dayLabel = (value: string) => day.format(fromDateOnly(value));
export const firstName = (name: string) => name.split(" ")[0] ?? name;
