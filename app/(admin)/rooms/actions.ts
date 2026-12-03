"use server";

import { verifyAdmin } from "@/lib/dal";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CreateRoomSchema, type UpdateActionState } from "@/lib/definitions";
import {
  editRoomDetails as updateRoom,
  endRoomAssignment as endAssignment,
  deleteRoom,
} from "@/lib/rooms";

function revalidateRoom(roomId: string) {
  revalidatePath("/rooms");
  revalidatePath("/tenants");
  revalidatePath(`/rooms/${roomId}`);
}

// Number("") is 0, so a blank field has to become NaN to be rejected.
function toNumber(value: FormDataEntryValue | null) {
  const text = String(value ?? "").replace(/,/g, "").trim();
  return text === "" ? Number.NaN : Number(text);
}

export async function editRoomDetails(
  _previousState: UpdateActionState,
  formData: FormData,
): Promise<UpdateActionState> {
  await verifyAdmin();
  const roomId = String(formData.get("roomId") ?? "");
  if (!roomId.trim()) return { success: false, error: "A valid room is required." };

  // A blank house name keeps the current house, so it is validated only when given.
  const houseName = formData.get("boardingHouseName");
  const parsed = CreateRoomSchema.safeParse({
    boardingHouseName: houseName ? String(houseName) : undefined,
    roomNumber: String(formData.get("roomName") ?? ""),
    monthlyRent: toNumber(formData.get("monthlyRent")),
    maxOccupancy: toNumber(formData.get("maxOccupancy")),
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const result = await updateRoom(roomId, parsed.data);
  if (result.success) {
    revalidateRoom(roomId);
    redirect(`/rooms/${roomId}`);
  }

  return result;
}

export async function endRoomAssignment(formData: FormData) {
  await verifyAdmin();
  const roomId = String(formData.get("roomId") ?? "");
  if (!roomId) throw new Error("Room id is required.");

  await endAssignment(roomId);
  revalidateRoom(roomId);
  redirect(`/rooms/${roomId}`);
}

export async function deleteRoomAction(roomId: string, formData: FormData) {
  void formData;
  await verifyAdmin();
  if (!roomId.trim()) throw new Error("Room id is required.");

  const result = await deleteRoom(roomId);
  if (!result.success) {
    redirect(`/rooms/${encodeURIComponent(roomId)}/edit?delete_error=${result.reason ?? "1"}`);
  }

  revalidateRoom(roomId);
  redirect("/rooms");
}
