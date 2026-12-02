function pgErrorCode(error: unknown): string | undefined {
	if (!(error instanceof Error)) return undefined;
	return (error.cause as {code?: string} | undefined)?.code;
}

// Name of the constraint or unique index a Postgres error was raised for, if any.
export function violatedConstraint(error: unknown): string | undefined {
	if (!(error instanceof Error)) return undefined;
	return (error.cause as {constraint_name?: string} | undefined)?.constraint_name;
}

export function isUniqueViolation(error: unknown): boolean {
	return pgErrorCode(error) === "23505";
}

export function isForeignKeyViolation(error: unknown): boolean {
	return pgErrorCode(error) === "23503";
}
