import "server-only";

import { NextResponse } from "next/server";
import { getCurrentUser, type CurrentUser, type Role } from "@/lib/auth";

type AuthResult =
  | { user: CurrentUser; response: null }
  | { user: null; response: NextResponse };

// `headers` (CORS, Cache-Control, …) are set on the 401/403 response, so a route
// can return `auth.response` as is.
export async function authorize(
  request: Request,
  allowed: Role[],
  { headers }: { headers?: HeadersInit } = {},
): Promise<AuthResult> {
  const user = await getCurrentUser(request);

  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401, headers }),
    };
  }

  if (!allowed.includes(user.role)) {
    return {
      user: null,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403, headers }),
    };
  }

  return { user, response: null };
}
