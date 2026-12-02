import { notFound } from "next/navigation";
import DashboardShell from "@/app/components/dashboard/DashboardShell";
import RoomDetails from "../RoomDetails";
import { verifyAdmin } from "@/lib/dal";
import { getRoomDetails } from "@/lib/room_management";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Room details" };

export default async function RoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  await verifyAdmin();
  const { roomId } = await params;
  const details = await getRoomDetails(roomId);

  if (!details) notFound();

  return (
    <DashboardShell section="ROOMS">
      <RoomDetails
        room={{
          id: details.room.roomId,
          identifier: details.room.roomNumber,
          monthly_rent: details.room.monthlyRent,
          max_occupancy: details.room.maxOccupancy,
        }}
        property={{ name: details.room.boardingHouseName ?? "Boarding house unassigned" }}
        occupancy={details.occupancy}
        tenant={
          details.tenant
            ? {
                full_name: `${details.tenant.firstName} ${details.tenant.lastName}`,
              }
            : null
        }
        assignment={
          details.tenant
            ? {
                start_date: details.tenant.startDate,
                end_date: details.tenant.endDate,
              }
            : null
        }
        currentBill={details.currentBill}
      />
    </DashboardShell>
  );
}
