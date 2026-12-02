import { notFound } from "next/navigation";
import { getBoardingHouses } from "@/lib/room";
import EditRoomForm from "@/app/(admin)/room_management/EditRoom";
import { verifyAdmin } from "@/lib/dal";
import { DELETE_ROOM_ERRORS, getRoomForEdit } from "@/lib/room_management";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Edit room" };

export default async function EditRoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ roomId: string }>;
  searchParams: Promise<{ delete_error?: string }>;
}) {
  await verifyAdmin();
  const [{ roomId }, query] = await Promise.all([params, searchParams]);
  const [room, houses] = await Promise.all([getRoomForEdit(roomId), getBoardingHouses()]);

  if (!room) notFound();

  const deleteError = query.delete_error
    ? query.delete_error === "occupied" || query.delete_error === "history"
      ? DELETE_ROOM_ERRORS[query.delete_error]
      : "This room could not be deleted while it has linked records."
    : null;

  return (
    <>
      {deleteError ? (
        <p role="alert" className="mt-4 w-full px-5 text-sm text-(--be-danger-text)">
          {deleteError}
        </p>
      ) : null}
      <EditRoomForm
        houses={houses}
        room={{
          boardingHouseName: room.boardingHouseName,
          id: room.roomId,
          identifier: room.roomNumber,
          monthly_rent: Number(room.monthlyRent),
          max_occupancy: Number(room.maxOccupancy),
        }}
      />
    </>
  );
}
