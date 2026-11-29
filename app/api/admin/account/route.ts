import { NextResponse } from "next/server";
import { z } from "zod";
import { authorize } from "@/lib/api-auth";
import { getAdminAccount, updateAdminName } from "@/lib/admin-account";

const headers = { "Cache-Control": "private, no-store"};

export async function GET(request: Request){
    const auth = await authorize(request, ["admin"]);
    if(auth.response) return auth.response;

    try{
        const profile = await getAdminAccount(auth.user.id);
        if(!profile){
            return NextResponse.json(
                { error: "Your account profile is unavailable."},
                { status: 404, headers },
            );
        }

        return NextResponse.json({ profile }, { headers });
    }catch{
        return NextResponse.json(
            { error: "Failed to load account information."},
            { status: 500, headers },
        );
    }
}

const profileUpdate = z.strictObject({ name: z.string().trim().min(1).max(120) });

export async function PATCH(request: Request){
    const auth = await authorize(request, ["admin"]);
    if(auth.response) return auth.response;

    const input = profileUpdate.safeParse(
        await request.json().catch(() => null),
    );

    if(!input.success){
        return NextResponse.json(
            { error: "Provide a valid display name."},
            {status: 400, headers},
        );
    }

    try{
        const profile = await updateAdminName(auth.user.id, input.data.name);
        if(!profile){
            return NextResponse.json(
                { error: "Your account profile is unavailable."},
                { status: 404, headers },
            );
        }
        return NextResponse.json(profile, { headers });
    }catch{
        return NextResponse.json(
            { error: "Could not save your account details."},
            { status: 500, headers },
        );
    }
}
