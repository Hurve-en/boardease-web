"use client";

import {FormEvent, useMemo, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowLeft, Check} from "lucide-react";
import {calculateTotal} from "@/lib/bill-math";
import Button from "@/app/components/ui/Button";
import {buttonClass} from "@/app/components/ui/button-class";
import Input from "@/app/components/ui/Field";
import PageFrame from "@/app/components/ui/PageFrame";

export type EditableBill = {
	billId: string;
	tenantName: string;
	roomNumber: string | null;
	billingMonth: string;
	dueDate: string;
	rentAmount: string;
	electricCharge: string;
	waterCharge: string;
};

type Errors = {
	dueDate?: string;
	rent?: string;
	electric?: string;
	water?: string;
	form?: string;
};

const AMOUNT_PATTERN = /^\d{0,8}(\.\d{0,2})?$/;
const amountInput =
	(set: (value: string) => void) =>
	(e: React.ChangeEvent<HTMLInputElement>) => {
		if (AMOUNT_PATTERN.test(e.target.value)) set(e.target.value);
	};
const toAmount = (value: string) =>
	value.trim() === "" ? Number.NaN : Number(value);
const isMoney = (n: number) =>
	Number.isFinite(n) && n >= 0 && Math.abs(Math.round(n * 100) - n * 100) < 1e-6;
const isDate = (value: string) =>
	/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const money = (value: string | number) =>
	new Intl.NumberFormat("en-PH", {style: "currency", currency: "PHP"}).format(
		Number(value) || 0,
	);
const monthLabel = (iso: string) =>
	new Intl.DateTimeFormat("en-GB", {
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${iso}T00:00:00Z`));

const INVALID = "Enter a valid amount (₱0.00 or more, up to 2 decimals).";

// Field order on screen, mapped to each control's id.
const FIELD_IDS: [keyof Errors, string][] = [
	["dueDate", "due"],
	["rent", "rent"],
	["electric", "electric"],
	["water", "water"],
];
const focusFirstInvalid = (errors: Errors) => {
	const id = FIELD_IDS.find(([key]) => errors[key])?.[1];
	if (id) requestAnimationFrame(() => document.getElementById(id)?.focus());
};

export default function EditBillForm({
	bill,
	paid,
}: {
	bill: EditableBill;
	paid: string;
}) {
	const router = useRouter();
	const detailPath = `/monthly-bills/${bill.billId}`;
	const [dueDate, setDueDate] = useState(bill.dueDate);
	const [rent, setRent] = useState(bill.rentAmount);
	const [electric, setElectric] = useState(bill.electricCharge);
	const [water, setWater] = useState(bill.waterCharge);
	const [errors, setErrors] = useState<Errors>({});
	const [saving, setSaving] = useState(false);

	const total = useMemo(() => {
		const n = (v: string) => (isMoney(toAmount(v)) ? toAmount(v) : 0);
		return calculateTotal(n(rent), n(electric), n(water));
	}, [rent, electric, water]);
	const balance = Math.max(0, Number(total) - Number(paid));

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (saving) return;

		const next: Errors = {};
		if (!isDate(dueDate)) next.dueDate = "Choose a due date.";
		else if (dueDate < bill.billingMonth)
			next.dueDate = "The due date can’t be before the billing month.";
		if (!isMoney(toAmount(rent))) next.rent = INVALID;
		if (!isMoney(toAmount(electric))) next.electric = INVALID;
		if (!isMoney(toAmount(water))) next.water = INVALID;
		setErrors(next);
		if (Object.keys(next).length > 0) {
			focusFirstInvalid(next);
			return;
		}

		setSaving(true);
		try {
			const response = await fetch(`/api/bills/${bill.billId}`, {
				method: "PATCH",
				headers: {"Content-Type": "application/json"},
				body: JSON.stringify({
					dueDate,
					rentAmount: toAmount(rent),
					electricCharge: toAmount(electric),
					waterCharge: toAmount(water),
				}),
			});
			const data = await response.json().catch(() => ({}));
			if (!response.ok) {
				setErrors({form: data.error || "Unable to save the changes."});
				return;
			}
			router.push(detailPath);
			router.refresh();
		} catch {
			setErrors({
				form: "Unable to save the changes. Check your connection and try again.",
			});
		} finally {
			setSaving(false);
		}
	}

	return (
		<PageFrame>
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h1>
						Edit bill
					</h1>
					<p>
						{bill.tenantName},{" "}
						{bill.roomNumber ? `Room ${bill.roomNumber}` : "No room"},{" "}
						{monthLabel(bill.billingMonth)}
					</p>
				</div>
				<Link href={detailPath} className={buttonClass({variant: "secondary"})}>
					<ArrowLeft size={15} /> Back to bill
				</Link>
			</div>

			<form
				onSubmit={submit}
				noValidate
				className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
				<section className="space-y-5 rounded-2xl border border-(--be-border-subtle) bg-white p-5">
					<p className="text-xs text-(--be-text-muted)">Fields marked * are required.</p>
					{errors.form && (
						<p
							role="alert"
							className="rounded-lg bg-(--be-danger-surface) px-4 py-3 text-xs text-(--be-danger-text)">
							{errors.form}
						</p>
					)}
					<p className="text-[13px] text-(--be-text-muted)">
						Tenant and billing month can’t be changed after a bill is created.
						You can edit the due date and charges.
					</p>

					<Input
						id="due"
						label="Due date"
						error={errors.dueDate}
						requiredMark
						required
						type="date"
						value={dueDate}
						min={bill.billingMonth}
						max="9999-12-31"
						onChange={(e) => setDueDate(e.target.value)}
					/>
					<Input
						id="rent"
						label="Rent amount"
						error={errors.rent}
						requiredMark
						required
						type="text"
						inputMode="decimal"
						maxLength={11}
						value={rent}
						onChange={amountInput(setRent)}
					/>
					<div className="grid gap-4 sm:grid-cols-2">
						<Input
							id="electric"
							label="Electricity charge"
							error={errors.electric}
							requiredMark
							required
							type="text"
							inputMode="decimal"
							maxLength={11}
							value={electric}
							onChange={amountInput(setElectric)}
						/>
						<Input
							id="water"
							label="Water charge"
							error={errors.water}
							requiredMark
							required
							type="text"
							inputMode="decimal"
							maxLength={11}
							value={water}
							onChange={amountInput(setWater)}
						/>
					</div>
				</section>

				<aside className="rounded-2xl border border-(--be-border-subtle) bg-white p-5">
					<h2 className="text-base font-semibold text-(--be-text-primary)">
						After saving
					</h2>
					<dl className="mt-4 space-y-3 text-[13px]">
						<Line label="New total" value={money(total)} />
						<Line label="Already paid" value={money(paid)} />
						<Line label="New balance" value={money(balance)} />
					</dl>
					{Number(total) < Number(paid) && (
						<p className="mt-3 text-xs text-(--be-danger-text)">
							The total can’t be less than what’s already been paid.
						</p>
					)}
					<Button type="submit" size="lg" disabled={saving} className="mt-5 w-full">
						<Check size={15} aria-hidden="true" /> {saving ? "Saving…" : "Save changes"}
					</Button>
					<Button
						variant="secondary"
						size="lg"
						onClick={() => router.push(detailPath)}
						className="mt-3 w-full">
						Cancel
					</Button>
				</aside>
			</form>
		</PageFrame>
	);
}

function Line({label, value}: {label: string; value: string}) {
	return (
		<div className="flex items-center justify-between gap-3">
			<dt className="text-(--be-text-muted)">{label}</dt>
			<dd className="break-all text-right text-(--be-text-primary)">{value}</dd>
		</div>
	);
}
