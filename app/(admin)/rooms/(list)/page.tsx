import { verifyAdmin } from "@/lib/dal";
import { getRoomSummary, getRooms } from "@/lib/rooms";
import RoomsClient, { type Room, type Summary } from "./rooms-client";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rooms" };

export default async function RoomsPage() {
  await verifyAdmin();

  let rooms: Room[] = [];
  let summary: Summary = { total: 0, occupied: 0, unoccupied: 0 };
  let error = "";
  try {
    const [roomSummary, roomList] = await Promise.all([getRoomSummary(), getRooms()]);
    summary = roomSummary;
    rooms = roomList.map((room) => ({
      roomId: room.roomId,
      roomNumber: room.roomNumber,
      boardingHouseName: room.boardingHouseName,
      monthlyRent: room.monthlyRent,
      maxOccupancy: room.maxOccupancy,
      status: room.status,
      currentTenant: room.currentTenant,
    }));
  } catch (cause) {
    console.error("LOAD ROOMS ERROR:", cause);
    error = "Unable to load rooms.";
  }

  return <RoomsClient rooms={rooms} summary={summary} error={error} />;
}
