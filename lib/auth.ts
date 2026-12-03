import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userRoles } from "@/db/schema";
import { createClient } from "@/lib/supabase/server";

export type Role = "admin" | "tenant";

export type CurrentUser = {
  id: string;
  email: string;
  role: Role;
  phone: string | null;
};

export async function getUserRole(userId: string): Promise<Role | undefined> {
  const [row] = await db
    .select({ role: userRoles.role })
    .from(userRoles)
    .where(eq(userRoles.userId, userId))
    .limit(1);
  return row?.role;
}

// Pass `request` for API calls (mobile sends a Bearer token).
// Pass nothing for web pages (uses the cookie session).
export async function getCurrentUser(
  request?: Request,
): Promise<CurrentUser | null> {
  try {
    let token: string | undefined;

    const header = request?.headers.get("Authorization");
    if (header) {
      if (!header.startsWith("Bearer ")) return null;
      token = header.slice("Bearer ".length).trim();
      if (!token) return null;
    }

    const supabase = await createClient();
    const { data, error } = token
      ? await supabase.auth.getUser(token)
      : await supabase.auth.getUser();
    const user = data.user;

    if (error || !user) {
      return null;
    }

    const role = await getUserRole(user.id);
    if (role !== "admin" && role !== "tenant") return null;

    return { id: user.id, email: user.email ?? "", role, phone: typeof user.user_metadata?.phone === "string" ? user.user_metadata.phone : null, };
  } catch {
    return null; // any error = not logged in (fails closed)
  }
}
