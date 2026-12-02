import {authUsers} from "drizzle-orm/supabase";
import {sql} from "drizzle-orm";

import {
	index,
	check,
	date,
	bigint,
	integer,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
	unique,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

export const assignmentStatusEnum = pgEnum("assignment_status", [
	"active",
	"inactive",
]);

export const roomStatusEnum = pgEnum("room_status", ["occupied", "unoccupied"]);

export const billStatusEnum = pgEnum("bill_status", [
	"paid",
	"partial",
	"unpaid",
]);

export const appRoleEnum = pgEnum("app_role", ["admin", "tenant"]);

export const paymentSubmissionStatusEnum = pgEnum(
	"payment_submission_status",
	["pending", "approved", "needs_update"],
);

export const userRoles = pgTable(
	"user_roles",
	{
		id: bigint("id", {mode: "number"})
			.primaryKey()
			.generatedByDefaultAsIdentity(),
		userId: uuid("user_id").notNull(),
		role: appRoleEnum("role").notNull(),
	},
	(table) => [unique("user_roles_user_id_key").on(table.userId)],
).enableRLS();

export const profiles = pgTable("profiles", {
	id: uuid("id").primaryKey(),

	email: text("email").notNull(),

	name: text("name").notNull().default("User"),

	createdAt: timestamp("created_at", {withTimezone: true})
		.notNull()
		.defaultNow(),
}).enableRLS();

export const tenants = pgTable(
	"tenants",
	{
		tenantId: uuid("tenant_id").primaryKey().defaultRandom(),

		userId: uuid("user_id")
			.notNull()
			.references(() => profiles.id, {onDelete: "cascade"}),

		firstName: text("first_name").notNull(),

		lastName: text("last_name").notNull(),

		contactNumber: text("contact_number").notNull(),

		archivedAt: timestamp("archived_at", {withTimezone: true}),

		createdAt: timestamp("created_at", {withTimezone: true})
			.notNull()
			.defaultNow(),
	},
	(table) => [unique("tenants_user_id_unique").on(table.userId)],
).enableRLS();

export const boardingHouses = pgTable("boarding_houses", {
	id: uuid("id").primaryKey().defaultRandom(),
	name: text("name").notNull().unique(),
}).enableRLS();

export const rooms = pgTable(
	"rooms",
	{
		roomId: uuid("room_id").primaryKey().defaultRandom(),

		boardingHouseId: uuid("boarding_house_id").references(() => boardingHouses.id),

		roomNumber: text("room_number").notNull(),

		monthlyRent: numeric("monthly_rent", {
			precision: 10,
			scale: 2,
		}).notNull(),

		maxOccupancy: integer("max_occupancy").notNull(),

		status: roomStatusEnum("status").notNull().default("unoccupied"),

		createdAt: timestamp("created_at", {withTimezone: true})
			.notNull()
			.defaultNow(),
	},
	(table) => [
		unique("rooms_house_room_unique").on(table.boardingHouseId, table.roomNumber).nullsNotDistinct(),
		check("rooms_capacity_positive", sql`${table.maxOccupancy} >= 1`),
		check("rooms_monthly_rent_nonnegative", sql`${table.monthlyRent} >= 0`),
	],
).enableRLS();

export const tenantRoomAssignment = pgTable(
	"tenant_room_assignment",
	{
		assignmentId: uuid("assignment_id").primaryKey().defaultRandom(),

		tenantId: uuid("tenant_id")
			.notNull()
			.references(() => tenants.tenantId, {onDelete: "cascade"}),

		// Restrict, not cascade: deleting a room must not erase its tenancy history.
		roomId: uuid("room_id")
			.notNull()
			.references(() => rooms.roomId, {onDelete: "restrict"}),

		startDate: date("start_date").notNull(),

		endDate: date("end_date").notNull(),

		status: assignmentStatusEnum("status").notNull().default("active"),
	},
	(table) => [
		check(
			"start_date_must_be_lesser_than_end_date",
			sql`${table.startDate} < ${table.endDate}`,
		),
		unique("room_assignment_room_start_unique").on(
			table.tenantId,
			table.roomId,
			table.startDate,
		),
		// A tenant lives in at most one room at a time.
		uniqueIndex("tenant_room_assignment_one_active_per_tenant")
			.on(table.tenantId)
			.where(sql`status = 'active'`),
	],
).enableRLS();

export const bills = pgTable(
	"bills",
	{
		billId: uuid("bill_id").primaryKey().defaultRandom(),

		tenantId: uuid("tenant_id")
			.notNull()
			.references(() => tenants.tenantId, {onDelete: "cascade"}),

		billingMonth: date("billing_month").notNull(),

		rentAmount: numeric("rent_amount", {
			precision: 10,
			scale: 2,
		}).notNull(),

		electricCharge: numeric("electric_charge", {
			precision: 10,
			scale: 2,
		}).notNull(),

		waterCharge: numeric("water_charge", {
			precision: 10,
			scale: 2,
		}).notNull(),

		totalAmount: numeric("total_amount", {
			precision: 10,
			scale: 2,
		}).notNull(),

		dueDate: date("due_date").notNull(),
		status: billStatusEnum("status").notNull().default("unpaid"),

		// Room the bill was issued for, so the bill number doesn't change when the tenant moves.
		// Null on bills created before this column existed; readers fall back to the current room.
		roomNumber: text("room_number"),

		outstandingBalance: numeric("outstanding_balance", {
			precision: 10,
			scale: 2,
		}).notNull(),

		createdAt: timestamp("created_at", {withTimezone: true})
			.notNull()
			.defaultNow(),
	},
	(table) => [
		unique("bills_tenant_billing_month_unique").on(
			table.tenantId,
			table.billingMonth,
		),
		check("rent_amount_nonnegative", sql`${table.rentAmount} >= 0`),
		check("electric_amount_nonnegative", sql`${table.electricCharge} >= 0`),
		check("water_amount_nonnegative", sql`${table.waterCharge} >= 0`),
		check("total_amount_nonnegative", sql`${table.totalAmount} >= 0`),
		check(
			"outstanding_balance_nonnegative",
			sql`${table.outstandingBalance} >= 0`,
		),
		check(
			"bills_outstanding_not_greater_than_total",
			sql`${table.outstandingBalance} <= ${table.totalAmount}`,
		),
		check(
			"bills_total_matches_charges",
			sql`${table.totalAmount} = ${table.rentAmount} + ${table.electricCharge} + ${table.waterCharge}`,
		),
	],
).enableRLS();

export const payments = pgTable(
	"payments",
	{
		paymentId: uuid("payment_id").primaryKey().defaultRandom(),

		billId: uuid("bill_id")
			.notNull()
			.references(() => bills.billId, {onDelete: "cascade"}),

		recordedBy: uuid("recorded_by")
			.notNull()
			.references(() => profiles.id),

		amount: numeric("amount", {
			precision: 10,
			scale: 2,
		}).notNull(),

		paymentDate: date("payment_date").notNull(),

		createdAt: timestamp("created_at", {withTimezone: true})
			.notNull()
			.defaultNow(),
	},
	(table) => [check("amount_nonnegative", sql`${table.amount} >= 0`)],
).enableRLS();

export const paymentSubmissions = pgTable("payment_submissions", {
	submissionId: uuid("submission_id").primaryKey().defaultRandom(),
	billId: uuid("bill_id").notNull().references(() => bills.billId, {onDelete: "cascade"}),
	submittedBy: uuid("submitted_by").notNull().references(() => tenants.tenantId, {onDelete: "cascade"}),
	amount: numeric("amount", { precision: 10, scale: 2}).notNull(),
	referenceNumber: text("reference_number").notNull(),
	receiptPath: text("receipt_path").notNull(),
	status: paymentSubmissionStatusEnum("status").notNull().default("pending"),
	reviewedBy: uuid("reviewed_by").references(() => profiles.id),
	reviewNote: text("review_note"),
	submittedAt: timestamp("submitted_at", { withTimezone: true}).notNull().defaultNow(),
	reviewedAt: timestamp("reviewed_at", { withTimezone: true}),
	paymentDate: date("payment_date"),
}).enableRLS();

export const notifications = pgTable("notifications", {
	id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
	recipientId: uuid("recipient_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
	role: appRoleEnum("role").notNull(),
	billId: uuid("bill_id").notNull().references(() => bills.billId, { onDelete: "cascade" }),
	kind: text("kind").notNull(),
	eventKey: text("event_key").notNull(),
	title: text("title").notNull(),
	body: text("body").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	readAt: timestamp("read_at", { withTimezone: true }),
}, t => [
	unique("notifications_event_unique").on(t.recipientId, t.eventKey),
	index("notifications_inbox_idx").on(t.recipientId, t.role, t.id),
]).enableRLS();

export const pushTokens = pgTable("push_tokens", {
	token: text("token").primaryKey(),
	userId: uuid("user_id").notNull().references(() => authUsers.id, {onDelete: "cascade"}),
	platform: text("platform"),
	updatedAt: timestamp("updated_at", {withTimezone: true}).notNull().defaultNow(),
}, t => [index("push_tokens_user_id_idx").on(t.userId)]).enableRLS();
