import "server-only";

import {eq} from "drizzle-orm";
import {db} from "@/db";
import {activeAssignment} from "@/lib/db/fragments";
import {rooms, tenantRoomAssignment, tenants} from "@/db/schema";
import type {CreateTenantInput, UpdateTenantInput} from "@/lib/definitions";

export async function updateTenant(tenantId: string, input: UpdateTenantInput) {
	const [tenant] = await db
		.update(tenants)
		.set(input)
		.where(eq(tenants.tenantId, tenantId))
		.returning();

	return tenant;
}

export async function createTenant(input: CreateTenantInput & { contactNumber: string }) {
	const [tenant] = await db.insert(tenants).values(input).returning();
	return tenant;
}

export async function getTenantById(tenantId: string) {
	const [tenant] = await db
		.select({
			tenantId: tenants.tenantId,
			userId: tenants.userId,
			firstName: tenants.firstName,
			lastName: tenants.lastName,
			contactNumber: tenants.contactNumber,
			createdAt: tenants.createdAt,
			roomNumber: rooms.roomNumber,
			assignmentStart: tenantRoomAssignment.startDate,
			assignmentEnd: tenantRoomAssignment.endDate,
		})
		.from(tenants)
		.leftJoin(
			tenantRoomAssignment,
			activeAssignment.ofTenant(tenants.tenantId),
		)
		.leftJoin(rooms, eq(rooms.roomId, tenantRoomAssignment.roomId))
		.where(eq(tenants.tenantId, tenantId))
		.limit(1);

	return tenant;
}
