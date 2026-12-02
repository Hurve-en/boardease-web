import "server-only";

// Query pieces that several lib modules must agree on.
import {and, desc, eq, sql, type AnyColumn, type SQL} from "drizzle-orm";
import {db} from "@/db";
import {rooms, tenantRoomAssignment, tenants} from "@/db/schema";

export const tenantFullName = sql<string>`${tenants.firstName} || ' ' || ${tenants.lastName}`;

// An assignment with status 'active' means the tenant occupies the room. Pass a column to
// correlate with the outer query, or an id.
export const activeAssignment = {
	ofTenant: (tenantId: AnyColumn | string): SQL =>
		and(eq(tenantRoomAssignment.tenantId, tenantId), eq(tenantRoomAssignment.status, "active"))!,
	ofRoom: (roomId: AnyColumn | string): SQL =>
		and(eq(tenantRoomAssignment.roomId, roomId), eq(tenantRoomAssignment.status, "active"))!,
};

// Subquery for the room a tenant lives in now. Built with the query builder so column
// qualifiers survive when the outer query selects from a single table.
export const currentRoomNumber = (tenantId: AnyColumn) =>
	db
		.select({roomNumber: rooms.roomNumber})
		.from(tenantRoomAssignment)
		.innerJoin(rooms, eq(rooms.roomId, tenantRoomAssignment.roomId))
		.where(activeAssignment.ofTenant(tenantId))
		.orderBy(desc(tenantRoomAssignment.startDate), desc(tenantRoomAssignment.assignmentId))
		.limit(1);

export function deriveBillStatus(balanceCents: number, totalCents: number): "paid" | "partial" | "unpaid" {
	if (balanceCents === 0) return "paid";
	return balanceCents < totalCents ? "partial" : "unpaid";
}
