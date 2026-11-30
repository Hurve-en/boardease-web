"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { verifyAdmin } from "@/lib/dal";
import { updateAdminName } from "@/lib/admin-account";

export async function saveProfile(formData: FormData){
    const admin = await verifyAdmin();
    const name = String(formData.get("name") ?? "").trim();

    if(!name || name.length > 120){
        redirect("/profile?error=invalid");
    }

    const updated = await updateAdminName(admin.userId, name);

    if(!updated){
        redirect("/profile?error=save");
    }

    revalidatePath("/profile");
    revalidatePath("/dashboard");
    redirect("/profile?saved=1");
}