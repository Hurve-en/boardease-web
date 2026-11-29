import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles } from "@/db/schema";

export async function getAdminAccount(userId: string){
    const [profile] = await db
        .select({
            name: profiles.name,
            email: profiles.email,
    })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

    return profile ?? null;
}

export async function updateAdminName(userId: string, name: string){
    const [profile] = await db
        .update(profiles)
        .set({ name })
        .where(eq(profiles.id, userId))
        .returning({ name: profiles.name });

    return profile;
}