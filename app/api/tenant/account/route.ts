import {NextResponse} from "next/server";
import {authorize} from "@/lib/api-auth";
import {z} from "zod";
import {getTenantAccount, updateProfileName, updateTenantPhone} from "@/lib/tenant-account";
import {normalizePhone} from "@/lib/definitions";

const headers = {"Cache-Control": "private, no-store"};

export async function GET(request: Request) {
  const auth = await authorize(request, ["tenant"]);
  if (auth.response) {
    auth.response.headers.set("Cache-Control", headers["Cache-Control"]);
    return auth.response;
  }
  try {
    const account = await getTenantAccount(auth.user.id);
    if (!account) return NextResponse.json({error: "Your account profile is unavailable."}, {status: 404, headers});
    return NextResponse.json(
      {
        ...account,
        profile: {
          ...account.profile,
          phone: account.profile.phone || auth.user.phone,
        },
      },
      { headers },
    );
  } catch {
    return NextResponse.json({error: "Failed to load account information."}, {status: 500, headers});
  }
}

const editProfile = z.union([
  z.strictObject({name: z.string().trim().min(1).max(120)}),
  z.strictObject({
    phone: z.string().trim().max(20)
      .regex(/^\+?[0-9 ()-]+$/)
      .refine(value => {
        const digits = value.replace(/\D/g, "").length;
        return digits >= 7 && digits <= 15;
      })
      // Accept "+63 9XX…" and "09XX…" alike, but store one format.
      .transform(normalizePhone),
  }),
]);

export async function PATCH(request: Request) {
  const auth = await authorize(request, ["tenant"]);
  if (auth.response) return auth.response;

  const input = editProfile.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return NextResponse.json({error: "Provide a valid display name or phone number."}, {status: 400, headers});
  }

  try {
    if ("phone" in input.data) {
      const tenant = await updateTenantPhone(auth.user.id, input.data.phone);
      if(!tenant){
        return NextResponse.json(
          { error: "Your tenant profile is unavailable."},
          { status: 404, headers },
        );
      }
      return NextResponse.json(tenant, { headers });
    }

    const profile = await updateProfileName(auth.user.id, input.data.name);
    if (!profile) return NextResponse.json({error: "Your account profile is unavailable."}, {status: 404, headers});
    return NextResponse.json(profile, {headers});
  } catch {
    return NextResponse.json({error: "Could not save your account details."}, {status: 500, headers});
  }
}
