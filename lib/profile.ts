import "server-only";

import {cache} from "react";
import {and, eq, type SQL} from "drizzle-orm";
import {db} from "@/db";
import {profiles} from "@/db/schema";

// Cached per request: the admin layout and the page both read it.
export const getAdminAccount = cache(async (userId: string) => {
	const [profile] = await db
		.select({name: profiles.name, email: profiles.email})
		.from(profiles)
		.where(eq(profiles.id, userId))
		.limit(1);

	return profile ?? null;
});

export function displayNameFromEmail(email: string) {
	const local = email.split("@")[0] ?? "";
	const words = local.split(/[._-]+/).filter(Boolean);
	if (words.length === 0) return "Owner";
	return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

// Profile name when set, otherwise a name derived from the email address.
export async function getAdminDisplayName(admin: {userId: string; email: string}) {
	const profile = await getAdminAccount(admin.userId);
	return profile?.name.trim() || displayNameFromEmail(admin.email);
}

// `guard` narrows who may be updated; nothing is returned when no row matched.
export async function updateProfileName(userId: string, name: string, guard?: SQL) {
	const [profile] = await db
		.update(profiles)
		.set({name})
		.where(and(eq(profiles.id, userId), guard))
		.returning({name: profiles.name});

	return profile;
}
