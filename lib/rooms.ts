import "server-only";

import {and, desc, eq, sql} from "drizzle-orm";
import {db} from "@/db";
import {
	bills,
	boardingHouses,
	profiles,
	rooms,
	tenantRoomAssignment,
	tenants,
} from "@/db/schema";
import type {CreateRoomInput, UpdateActionState} from "./definitions";
import {isForeignKeyViolation, isUniqueViolation} from "./db-errors";
import {billingMonthStart, dayAfter, manilaToday} from "./dates";

export type RoomSummary = {
	total: number;
	occupied: number;
	unoccupied: number;
};

export type RoomListItem = {
	boardingHouseName: string | null;
	roomId: string;
	roomNumber: string;
	monthlyRent: string;
	maxOccupancy: number;
	status: "occupied" | "unoccupied";
	createdAt: Date;
	currentTenant: string | null;
	assignmentStart: string | null;
};

export async function getRoomSummary(): Promise<RoomSummary> {
	const [row] = await db
		.select({
			total: sql<number>`count(*)`,
			occupied: sql<number>`count(*) filter (where ${rooms.status} = 'occupied')`,
			unoccupied: sql<number>`count(*) filter (where ${rooms.status} = 'unoccupied')`,
		})
		.from(rooms);

	return {
		total: Number(row?.total ?? 0),
		occupied: Number(row?.occupied ?? 0),
		unoccupied: Number(row?.unoccupied ?? 0),
	};
}

export async function getRooms(): Promise<RoomListItem[]> {
	return (
		db
			.select({
				boardingHouseName: boardingHouses.name,
				roomId: rooms.roomId,
				roomNumber: rooms.roomNumber,
				monthlyRent: rooms.monthlyRent,
				maxOccupancy: rooms.maxOccupancy,
				status: rooms.status,
				createdAt: rooms.createdAt,
				currentTenant: sql<
					string | null
				>`${tenants.firstName} || ' ' || ${tenants.lastName}`,
				assignmentStart: tenantRoomAssignment.startDate,
			})
			.from(rooms)
			.leftJoin(boardingHouses, eq(rooms.boardingHouseId, boardingHouses.id))
			// first join is for the frontend to determine if it has an active tenant or not
			.leftJoin(
				tenantRoomAssignment,
				and(
					eq(tenantRoomAssignment.roomId, rooms.roomId),
					eq(tenantRoomAssignment.status, "active"),
				),
			)
			// second join is for the tenant's name
			.leftJoin(tenants, eq(tenants.tenantId, tenantRoomAssignment.tenantId))
			.orderBy(rooms.roomNumber)
	);
}

export function getBoardingHouses() {
	return db.select({name: boardingHouses.name}).from(boardingHouses).orderBy(boardingHouses.name);
}

type RoomTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function resolveHouseId(tx: RoomTransaction, name: string) {
	const [house] = await tx.insert(boardingHouses).values({name})
		.onConflictDoUpdate({target: boardingHouses.name, set: {name}})
		.returning({id: boardingHouses.id});
	return house.id;
}

export async function createRoom(input: CreateRoomInput) {
	return db.transaction(async (tx) => {
		const boardingHouseId = input.boardingHouseName ? await resolveHouseId(tx, input.boardingHouseName) : null;
		const [room] = await tx.insert(rooms).values({
			boardingHouseId,
			roomNumber: input.roomNumber,
			monthlyRent: input.monthlyRent.toFixed(2),
			maxOccupancy: input.maxOccupancy,
		}).returning();
		return room;
	});
}

export type RoomDetails = {
  room: {
    roomId: string;
    roomNumber: string;
    boardingHouseName: string | null;
    monthlyRent: number;
    maxOccupancy: number;
    status: string;
  };
  occupancy: number;

  tenant: {
    tenantId: string;
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: string;
    startDate: string;
    endDate: string;
  } | null;

  currentBill: {
    billId: string;
    billingMonth: string;
    totalAmount: number;
    outstandingBalance: number;
    status: string;
    dueDate: string;
  } | null;
};

export async function getRoomDetails(roomId: string): Promise<RoomDetails | null> {
	const month = billingMonthStart();

	// Like the rest of the app, an assignment with status 'active' means the tenant occupies the room,
	// so this page and its End assignment button agree with the rooms and tenants lists.
	const roomQuery = db
		.select({
			roomId: rooms.roomId,
			roomNumber: rooms.roomNumber,
			boardingHouseName: boardingHouses.name,
			monthlyRent: rooms.monthlyRent,
			maxOccupancy: rooms.maxOccupancy,
			roomStatus: rooms.status,
			tenantId: tenants.tenantId,
			firstName: tenants.firstName,
			lastName: tenants.lastName,
			email: profiles.email,
			contactNumber: tenants.contactNumber,
			startDate: tenantRoomAssignment.startDate,
			endDate: tenantRoomAssignment.endDate,
			billId: bills.billId,
			billingMonth: bills.billingMonth,
			totalAmount: bills.totalAmount,
			outstandingBalance: bills.outstandingBalance,
			billStatus: bills.status,
			dueDate: bills.dueDate,
		})
		.from(rooms)
		.leftJoin(boardingHouses, eq(rooms.boardingHouseId, boardingHouses.id))
		.leftJoin(
			tenantRoomAssignment,
			and(
				eq(tenantRoomAssignment.roomId, rooms.roomId),
				eq(tenantRoomAssignment.status, "active"),
			),
		)
		.leftJoin(tenants, eq(tenants.tenantId, tenantRoomAssignment.tenantId))
		.leftJoin(profiles, eq(profiles.id, tenants.userId))
		.leftJoin(
			bills,
			and(
				eq(bills.tenantId, tenants.tenantId),
				eq(bills.billingMonth, month),
			),
		)
		.where(eq(rooms.roomId, roomId))
		.orderBy(desc(tenantRoomAssignment.startDate))
		.limit(1);

	const occupancyQuery = db
		.select({count: sql<number>`count(*)`})
		.from(tenantRoomAssignment)
		.where(and(
			eq(tenantRoomAssignment.roomId, roomId),
			eq(tenantRoomAssignment.status, "active"),
		));

	const [[row], [occupancyRow]] = await Promise.all([roomQuery, occupancyQuery]);
	if (!row) return null;

	return {
		room: {
			roomId: row.roomId,
			roomNumber: row.roomNumber,
			boardingHouseName: row.boardingHouseName,
			monthlyRent: Number(row.monthlyRent),
			maxOccupancy: Number(row.maxOccupancy),
			status: row.roomStatus,
		},
		occupancy: Number(occupancyRow?.count ?? 0),
		tenant: row.tenantId
			? {
					tenantId: row.tenantId,
					firstName: row.firstName!,
					lastName: row.lastName!,
					email: row.email!,
					contactNumber: row.contactNumber!,
					startDate: row.startDate!,
					endDate: row.endDate!,
				}
			: null,
		currentBill: row.billId
			? {
					billId: row.billId,
					billingMonth: row.billingMonth!,
					totalAmount: Number(row.totalAmount),
					outstandingBalance: Number(row.outstandingBalance),
					status: row.billStatus!,
					dueDate: row.dueDate!,
				}
			: null,
	};
}

// The five fields the edit form needs, without the tenant and bill joins of getRoomDetails.
export async function getRoomForEdit(roomId: string) {
	const [room] = await db
		.select({
			roomId: rooms.roomId,
			roomNumber: rooms.roomNumber,
			boardingHouseName: boardingHouses.name,
			monthlyRent: rooms.monthlyRent,
			maxOccupancy: rooms.maxOccupancy,
		})
		.from(rooms)
		.leftJoin(boardingHouses, eq(rooms.boardingHouseId, boardingHouses.id))
		.where(eq(rooms.roomId, roomId))
		.limit(1);
	return room ?? null;
}

export async function endRoomAssignment(roomId: string) {
	const today = manilaToday();

	const [assignment] = await db
		.select({
			assignmentId: tenantRoomAssignment.assignmentId,
			startDate: tenantRoomAssignment.startDate,
		})
		.from(tenantRoomAssignment)
		.where(and(
			eq(tenantRoomAssignment.roomId, roomId),
			eq(tenantRoomAssignment.status, "active"),
		))
		// Same assignment the room page shows.
		.orderBy(desc(tenantRoomAssignment.startDate))
		.limit(1);

	if (!assignment) {
		throw new Error("No active assignment found for this room.");
	}

	await db.transaction(async (tx) => {
		await tx
			.update(tenantRoomAssignment)
			.set({
				status: "inactive",
				// The DB requires start_date < end_date, so a same-day or future assignment ends the day after it starts.
				endDate: assignment.startDate < today ? today : dayAfter(assignment.startDate),
			})
			.where(eq(tenantRoomAssignment.assignmentId, assignment.assignmentId));

		await tx
			.update(rooms)
			.set({status: "unoccupied"})
			.where(eq(rooms.roomId, roomId));
	});
}

export async function editRoomDetails(
	roomId: string,
	input: CreateRoomInput,
): Promise<UpdateActionState> {
	try {
		const outcome = await db.transaction(async (tx) => {
			const [occupants] = await tx
				.select({count: sql<number>`count(*)`})
				.from(tenantRoomAssignment)
				.where(and(
					eq(tenantRoomAssignment.roomId, roomId),
					eq(tenantRoomAssignment.status, "active"),
				));
			const current = Number(occupants?.count ?? 0);
			if (input.maxOccupancy < current) {
				return {success: false, error: `Max occupancy can't be lower than the ${current} current ${current === 1 ? "tenant" : "tenants"}.`};
			}

			// A blank house name keeps the current house.
			const boardingHouseId = input.boardingHouseName ? await resolveHouseId(tx, input.boardingHouseName) : undefined;
			const [room] = await tx.update(rooms).set({
				boardingHouseId,
				roomNumber: input.roomNumber,
				monthlyRent: input.monthlyRent.toFixed(2),
				maxOccupancy: input.maxOccupancy,
			}).where(eq(rooms.roomId, roomId)).returning({id: rooms.roomId});
			if (!room) return {success: false, error: "Room not found."};
			return null;
		});
		if (outcome) return outcome;
	} catch (error) {
		return {success: false, error: isUniqueViolation(error)
			? "This room identifier already exists in that house." : "Could not update the room."};
	}
	return {success: true};
}

export const DELETE_ROOM_ERRORS = {
	occupied: "End the current tenant's assignment before deleting this room.",
	history: "This room has past tenants, so it can't be deleted. Its tenancy history is kept.",
} as const;

export async function deleteRoom(
	roomId: string,
): Promise<UpdateActionState & {reason?: keyof typeof DELETE_ROOM_ERRORS}> {
	if (!roomId.trim()) return {success: false, error: "A valid room is required."};

	// Never delete a room someone is living in, and keep rooms with tenancy history
	// (the DB also restricts deleting a room that has assignments).
	const [assignment] = await db
		.select({status: tenantRoomAssignment.status})
		.from(tenantRoomAssignment)
		.where(eq(tenantRoomAssignment.roomId, roomId))
		.orderBy(sql`${tenantRoomAssignment.status} = 'active' desc`)
		.limit(1);
	if (assignment) {
		const reason = assignment.status === "active" ? "occupied" : "history";
		return {success: false, reason, error: DELETE_ROOM_ERRORS[reason]};
	}

	try {
		const [deleted] = await db
			.delete(rooms)
			.where(eq(rooms.roomId, roomId))
			.returning({roomId: rooms.roomId});
		if (!deleted) return {success: false, error: "Room not found."};
	} catch (error) {
		// An assignment added after the check above.
		if (isForeignKeyViolation(error)) return {success: false, reason: "history", error: DELETE_ROOM_ERRORS.history};
		console.error("Error deleting room:", error);
		return {success: false, error: "This room could not be deleted while it has linked records."};
	}

	return {success: true, message: "Room deleted."};
}
