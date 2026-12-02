// Parsing and validation for the money and date inputs of the bill forms.
import type {ChangeEvent} from "react";
import {toCents} from "./bill-math";

// Up to 8 digits and 2 decimals, matching numeric(10,2).
export const AMOUNT_PATTERN = /^\d{0,8}(\.\d{0,2})?$/;

export const amountInput =
	(set: (value: string) => void) =>
	(e: ChangeEvent<HTMLInputElement>) => {
		if (AMOUNT_PATTERN.test(e.target.value)) set(e.target.value);
	};

export const toAmount = (value: string) =>
	value.trim() === "" ? Number.NaN : Number(value.replace(/,/g, ""));

export const isMoney = (n: number) =>
	Number.isFinite(n) && n >= 0 && Math.abs(toCents(n) - n * 100) < 1e-6;

export const isDate = (value: string) =>
	/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
