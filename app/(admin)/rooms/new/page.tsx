import AddRoom from "../AddRoom";
import { getBoardingHouses } from "@/lib/rooms";
import { verifyAdmin } from "@/lib/dal";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Add room" };

export default async function AddRoomPage() {
  await verifyAdmin();
  return (
    <>
      <AddRoom houses={await getBoardingHouses()} />
    </>
  );
}
