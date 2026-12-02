"use client";

import {FormEvent, useMemo, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowLeft, Check} from "lucide-react";
import {calculateTotal} from "@/lib/bill-math";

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

const inputBase =
	"mt-2 h-[42px] w-full rounded-lg bg-white px-3.5 text-sm text-(--be-text-primary) transition";
const inputOk =
	"border border-(--be-border-input) focus:border-(--be-action-primary)";
const inputBad =
	"border border-(--be-danger-text) ring-1 ring-(--be-danger-text) focus:ring-2 focus:ring-(--be-danger-text)";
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
		<div className="mx-auto w-full max-w-[1200px] flex-1 px-8 pb-12 pt-8">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h1 className="text-[32px] font-semibold tracking-tight text-(--be-text-primary)">
						Edit bill
					</h1>
					<p className="mt-1 text-sm text-(--be-text-muted)">
						{bill.tenantName},{" "}
						{bill.roomNumber ? `Room ${bill.roomNumber}` : "No room"},{" "}
						{monthLabel(bill.billingMonth)}
					</p>
				</div>
				<Link
					href={detailPath}
					className="inline-flex h-[42px] items-center gap-2 rounded-lg border border-(--be-border-strong) bg-white px-4 text-[13px] font-semibold text-(--be-action-primary) hover:bg-(--be-surface-subtle)">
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

					<Field id="due" label="Due date" error={errors.dueDate}>
						<input
							id="due"
							type="date"
							value={dueDate}
							min={bill.billingMonth}
							max="9999-12-31"
							onChange={(e) => setDueDate(e.target.value)}
							required
							aria-invalid={Boolean(errors.dueDate)}
							aria-describedby={errors.dueDate ? "due-error" : undefined}
							className={`${inputBase} ${errors.dueDate ? inputBad : inputOk}`}
						/>
					</Field>
					<Field id="rent" label="Rent amount" error={errors.rent}>
						<input
							id="rent"
							type="text"
							inputMode="decimal"
							maxLength={11}
							value={rent}
							onChange={amountInput(setRent)}
							required
							aria-invalid={Boolean(errors.rent)}
							aria-describedby={errors.rent ? "rent-error" : undefined}
							className={`${inputBase} ${errors.rent ? inputBad : inputOk}`}
						/>
					</Field>
					<div className="grid gap-4 sm:grid-cols-2">
						<Field
							id="electric"
							label="Electricity charge"
							error={errors.electric}>
							<input
								id="electric"
								type="text"
								inputMode="decimal"
								maxLength={11}
								value={electric}
								onChange={amountInput(setElectric)}
								required
								aria-invalid={Boolean(errors.electric)}
								aria-describedby={errors.electric ? "electric-error" : undefined}
								className={`${inputBase} ${errors.electric ? inputBad : inputOk}`}
							/>
						</Field>
						<Field id="water" label="Water charge" error={errors.water}>
							<input
								id="water"
								type="text"
								inputMode="decimal"
								maxLength={11}
								value={water}
								onChange={amountInput(setWater)}
								required
								aria-invalid={Boolean(errors.water)}
								aria-describedby={errors.water ? "water-error" : undefined}
								className={`${inputBase} ${errors.water ? inputBad : inputOk}`}
							/>
						</Field>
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
					<button
						type="submit"
						disabled={saving}
						className="mt-5 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-(--be-action-primary) text-[13px] font-semibold text-white hover:bg-(--be-action-primary-hover) disabled:opacity-70">
						<Check size={15} /> {saving ? "Saving…" : "Save changes"}
					</button>
					<button
						type="button"
						onClick={() => router.push(detailPath)}
						className="mt-3 h-[42px] w-full rounded-lg border border-(--be-border-strong) text-[13px] font-semibold text-(--be-text-secondary) hover:bg-(--be-surface-subtle)">
						Cancel
					</button>
				</aside>
			</form>
		</div>
	);
}

function Field({
	id,
	label,
	error,
	children,
}: {
	id: string;
	label: string;
	error?: string;
	children: React.ReactNode;
}) {
	return (
		<div>
			<label
				htmlFor={id}
				className="block text-[13px] font-semibold text-(--be-text-primary)">
				{label} <span aria-hidden="true">*</span>
			</label>
			{children}
			{error && (
				<p id={`${id}-error`} className="mt-2 text-xs text-(--be-danger-text)">
					{error}
				</p>
			)}
		</div>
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
