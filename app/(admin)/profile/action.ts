"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { verifyAdmin } from "@/lib/dal";
import { updateProfileName } from "@/lib/profile";

export async function saveProfile(formData: FormData){
    const admin = await verifyAdmin();
    const name = String(formData.get("name") ?? "").trim();

    if(!name || name.length > 120){
        redirect("/profile?error=invalid");
    }

    const updated = await updateProfileName(admin.userId, name);

    if(!updated){
        redirect("/profile?error=save");
    }

    // The name also shows in the shared admin layout's top bar.
    revalidatePath("/", "layout");
    redirect("/profile?saved=1");
}