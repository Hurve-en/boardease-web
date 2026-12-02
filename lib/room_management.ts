

import "server-only";
import {and, desc, eq, sql} from "drizzle-orm";
import {db} from "@/db";
import {
	boardingHouses,
	rooms,
	bills,
	tenants,
	profiles,
	tenantRoomAssignment,
} from "@/db/schema";
import { resolveHouseId, isDuplicateRoomNumber } from "./room";
import { isForeignKeyViolation } from "./db-errors";
import { CreateRoomSchema } from "./definitions";
import { revalidatePath } from "next/cache";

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

export function CurrentMonthlyBill(now = new Date()): string {
	const [year, month] = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Manila",
		year: "numeric",
		month: "2-digit",
	})
		.format(now)
		.split("-");
	return `${year}-${month}-01`;
}

function currentDate(now = new Date()): string {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Manila",
	}).format(now);
}



export async function getRoomDetails(roomId: string): Promise<RoomDetails | null> {
	const month = CurrentMonthlyBill();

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

export async function EndRoomAssignment(roomId: string) {
	const today = currentDate();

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

	revalidatePath("/tenants");
	revalidatePath("/rooms");
	revalidatePath(`/room_management/${roomId}`);
}


function dayAfter(value: string) {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}

export type UpdateActionState = {
  success: boolean;
  error?: string;
  message?: string;
};

export async function EditRoomDetails(
  _prev: UpdateActionState,
  formData: FormData,
): Promise<UpdateActionState> {

	const roomId = String(formData.get("roomId") ?? "");
	if (!roomId.trim()) return {success: false, error: "A valid room is required."};

	// Blank house name keeps the current house, so it is validated only when given.
	const rawName = formData.get("boardingHouseName");
	const toNumber = (value: FormDataEntryValue | null) => {
		const text = String(value ?? "").replace(/,/g, "").trim();
		return text === "" ? Number.NaN : Number(text);
	};
	const parsed = CreateRoomSchema.safeParse({
		boardingHouseName: rawName ? String(rawName) : undefined,
		roomNumber: String(formData.get("roomName") ?? ""),
		monthlyRent: toNumber(formData.get("monthlyRent")),
		maxOccupancy: toNumber(formData.get("maxOccupancy")),
	});
	if (!parsed.success) return {success: false, error: parsed.error.issues[0].message};
	const input = parsed.data;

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
		return {success: false, error: isDuplicateRoomNumber(error)
			? "This room identifier already exists in that house." : "Could not update the room."};
	}
	revalidatePath("/rooms");
	revalidatePath("/tenants");
	revalidatePath(`/room_management/${roomId}`);
	return {success: true};
}


export const DELETE_ROOM_ERRORS = {
	occupied: "End the current tenant's assignment before deleting this room.",
	history: "This room has past tenants, so it can't be deleted. Its tenancy history is kept.",
} as const;

export async function DeleteRoom(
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

	revalidatePath("/rooms");
	revalidatePath("/tenants");
	revalidatePath(`/room_management/${roomId}`);
	return {success: true, message: "Room deleted."};
}
