import { notFound } from "next/navigation";
import { getBoardingHouses } from "@/lib/room";
import DashboardShell from "@/app/components/dashboard/DashboardShell";
import EditRoomForm from "@/app/room_management/EditRoom";
import { verifyAdmin } from "@/lib/dal";
import { DELETE_ROOM_ERRORS, getRoomDetails } from "@/lib/room_management";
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
  const details = await getRoomDetails(roomId);

  if (!details) notFound();

  const deleteError = query.delete_error
    ? query.delete_error === "occupied" || query.delete_error === "history"
      ? DELETE_ROOM_ERRORS[query.delete_error]
      : "This room could not be deleted while it has linked records."
    : null;

  return (
    <DashboardShell section="ROOMS">
      {deleteError ? (
        <p role="alert" className="mx-auto mt-6 w-full max-w-[1200px] px-8 text-sm text-(--be-danger-text)">
          {deleteError}
        </p>
      ) : null}
      <EditRoomForm
        houses={await getBoardingHouses()}
        room={{
          boardingHouseName: details.room.boardingHouseName,
          id: details.room.roomId,
          identifier: details.room.roomNumber,
          monthly_rent: details.room.monthlyRent,
          max_occupancy: details.room.maxOccupancy,
        }}
      />
    </DashboardShell>
  );
}
