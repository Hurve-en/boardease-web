import "server-only";
import {and, desc, eq, isNotNull, isNull, notExists, sql} from "drizzle-orm";
import {db} from "@/db";
import {boardingHouses, profiles, rooms, tenantRoomAssignment, tenants} from "@/db/schema";
import {activeAssignment} from "@/lib/db/fragments";
import {updateProfileName} from "@/lib/profile";

const currentRoom = db.select({roomNumber: rooms.roomNumber, houseName: boardingHouses.name})
  .from(tenantRoomAssignment)
  .innerJoin(rooms, eq(rooms.roomId, tenantRoomAssignment.roomId))
  .leftJoin(boardingHouses, eq(rooms.boardingHouseId, boardingHouses.id))
  .where(activeAssignment.ofTenant(tenants.tenantId))
  .orderBy(desc(tenantRoomAssignment.startDate), desc(tenantRoomAssignment.assignmentId)).limit(1).as("current_room");

export async function getTenantAccount(userId: string) {
  const [account] = await db.select({
    name: profiles.name,
    email: profiles.email,
    tenantId: tenants.tenantId,
    archivedAt: tenants.archivedAt,
    roomNumber: currentRoom.roomNumber,
    boardingHouseName: currentRoom.houseName,
    phone: tenants.contactNumber,
  }).from(profiles)
    .leftJoin(tenants, eq(tenants.userId, profiles.id))
    .leftJoinLateral(currentRoom, sql`true`)
    .where(eq(profiles.id, userId)).limit(1);
  if (!account) return null;
  return {
    profile: {name: account.name, email: account.email, phone: account.phone ?? null,},
    tenancy: account.tenantId && !account.archivedAt ? {roomNumber: account.roomNumber, boardingHouseName: account.boardingHouseName} : null,
    // Houses do not yet have an owner relationship.
    // Never expose an arbitrary admin's profile as the tenant's owner.
    owner: null,
  };
}

// Archived tenants keep read access to their account but can no longer edit it.
// Both updates return nothing for them, which the route reports as unavailable.
export async function updateTenantName(userId: string, name: string) {
  const archivedTenant = db.select({one: sql`1`}).from(tenants)
    .where(and(eq(tenants.userId, userId), isNotNull(tenants.archivedAt)));
  return updateProfileName(userId, name, notExists(archivedTenant));
}

export async function updateTenantPhone(userId: string, phone: string){
  const [tenant] = await db
    .update(tenants)
    .set({ contactNumber: phone})
    .where(and(eq(tenants.userId, userId), isNull(tenants.archivedAt)))
    .returning({ phone: tenants.contactNumber });

  return tenant;
}