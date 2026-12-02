"use server";

import { assignRoom, setTenantArchived } from "@/lib/tenants";
import { verifyAdmin } from "@/lib/dal";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function assignRoomAction(input: {
  tenant_Id: string;
  roomId: string;
  start_date: string;
  end_date: string;
  status: "active" | "inactive";
}) {
  await verifyAdmin();
  const result = await assignRoom(input);
  if (result.ok) {
    revalidatePath("/tenants");
    revalidatePath("/rooms");
    revalidatePath(`/rooms/${input.roomId}`);
  }
  return result;
}

function revalidateTenantLists() {
  revalidatePath("/tenants");
  revalidatePath("/tenants/archived");
  revalidatePath("/rooms");
  revalidatePath("/dashboard");
  revalidatePath("/monthly-bills/new");
}

export async function archiveTenantAction(tenantId: string, formData: FormData) {
  void formData;
  await verifyAdmin();
  const result = await setTenantArchived(tenantId, true);
  if (!result.success) redirect("/tenants?archive_error=1");
  revalidateTenantLists();
  redirect("/tenants?tenant_notice=archived");
}

export async function restoreTenantAction(tenantId: string, formData: FormData) {
  await verifyAdmin();
  const base = formData.get("from") === "archived" ? "/tenants/archived" : "/tenants";
  const result = await setTenantArchived(tenantId, false);
  if (!result.success) redirect(`${base}?archive_error=1`);
  revalidateTenantLists();
  redirect(`${base}?tenant_notice=restored`);
}
