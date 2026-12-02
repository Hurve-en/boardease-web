import { and, eq, lt, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { pushTokens } from "@/db/schema";
import { authorize } from "@/lib/api-auth";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Cache-Control": "private, no-store",
};
export function OPTIONS() { return new Response(null, { status: 204, headers }); }

// How long a token must go without being re-registered before another account may claim it.
const STALE_AFTER = "30 days";

const body = z.object({
  token: z.string().regex(/^Expo(nent)?PushToken\[.+\]$/),
  platform: z.enum(["ios", "android"]).optional(),
});

export async function POST(request: Request) {
  const auth = await authorize(request, ["admin", "tenant"]);
  if (!auth.user) return Response.json({ error: "Access denied" }, { status: auth.response.status, headers });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid token" }, { status: 400, headers });

  const { token, platform } = parsed.data;
  const userId = auth.user.id;
  // A token already registered to someone else is only handed over once that
  // registration is stale, so one account can't silently take another's device alerts.
  const reusable = or(eq(pushTokens.userId, userId), lt(pushTokens.updatedAt, sql`now() - ${STALE_AFTER}::interval`));
  const result = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ userId: pushTokens.userId, reusable: sql<boolean>`${reusable}` })
      .from(pushTokens).where(eq(pushTokens.token, token)).for("update");
    if (existing && !existing.reusable) return { saved: false, previousUserId: existing.userId };
    const saved = await tx.insert(pushTokens)
      .values({ token, userId, platform })
      .onConflictDoUpdate({
        target: pushTokens.token,
        set: { userId, platform, updatedAt: sql`now()` },
        setWhere: reusable,
      })
      .returning({ token: pushTokens.token });
    return { saved: saved.length > 0, previousUserId: existing?.userId ?? null };
  });

  const tokenHint = `${token.slice(0, 22)}…`;
  if (!result.saved) {
    console.warn("PUSH TOKEN CROSS-USER REASSIGNMENT BLOCKED:", { token: tokenHint, owner: result.previousUserId, requestedBy: userId });
    return Response.json(
      { error: "This device's notifications are linked to another account. Sign out of that account on this device, then try again." },
      { status: 409, headers },
    );
  }
  if (result.previousUserId && result.previousUserId !== userId) {
    console.warn("PUSH TOKEN REASSIGNED FROM STALE OWNER:", { token: tokenHint, from: result.previousUserId, to: userId });
  }
  return Response.json({ ok: true }, { headers });
}

// call on logout so the next person on the device doesn't get this user's alerts
export async function DELETE(request: Request) {
  const auth = await authorize(request, ["admin", "tenant"]);
  if (!auth.user) return Response.json({ error: "Access denied" }, { status: auth.response.status, headers });
  const parsed = body.pick({ token: true }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid token" }, { status: 400, headers });

  await db.delete(pushTokens).where(and(eq(pushTokens.token, parsed.data.token), eq(pushTokens.userId, auth.user.id)));
  return Response.json({ ok: true }, { headers });
}