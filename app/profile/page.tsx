import DashboardShell from "../components/dashboard/DashboardShell";
import { verifyAdmin } from "@/lib/dal";
import { getAdminAccount } from "@/lib/admin-account";
import { notFound } from "next/navigation";
import { saveProfile } from "./action";
import Link from "next/link";
import { signOut } from "@/app/login/actions";
import Button from "@/app/components/ui/Button";
import { buttonClass } from "@/app/components/ui/button-class";
import Input from "@/app/components/ui/Field";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin profile" };

type Props = {
    searchParams: Promise<{ saved?: string; error?: string }>;
};

export default async function ProfilePage({ searchParams}: Props){
    const admin = await verifyAdmin();
    const profile = await getAdminAccount(admin.userId);
    const params = await searchParams;

    if(!profile) notFound();

    return (
        <DashboardShell section="PROFILE">
        <div className="dashboard-content">
            <section className="tenant-page-heading">
            <div>
                <h1>Admin profile</h1>
                <p>View and update your account details.</p>
            </div>
            </section>

            {params.saved === "1" && (
            <p role="status" className="tenant-action-feedback">
                Profile updated.
            </p>
            )}

            {params.error && (
            <p role="alert" className="tenant-action-feedback is-error">
                {params.error === "invalid"
                ? "Enter a name with 1 to 120 characters."
                : "Could not save your profile. Please try again."}
            </p>
            )}

            <section className="rounded-xl border border-(--be-border-subtle) bg-white p-6">
            <form action={saveProfile} className="grid max-w-lg gap-5">
                <Input
                    id="name"
                    label="Display name"
                    name="name"
                    defaultValue={profile.name}
                    autoComplete="name"
                    required
                    maxLength={120}
                />

                <Input
                    id="email"
                    label="Email"
                    type="email"
                    value={profile.email}
                    readOnly
                    hint="Email changes require confirmation and aren’t included in this form."
                />

                <Button type="submit" size="lg" className="w-fit">
                    Save changes
                </Button>
            </form>
            </section>

            <section className="mt-5 rounded-xl border border-(--be-border-subtle) bg-white p-6">
                <h2 className="text-base font-semibold text-(--be-text-primary)">Password &amp; security</h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-(--be-text-muted)">
                    Request a secure password reset link by email.
                </p>
                <Link
                    href={`/forgot-password?email=${encodeURIComponent(profile.email)}`}
                    className={buttonClass({ variant: "secondary", size: "lg", className: "mt-5" })}
                >
                    Reset password
                </Link>
            </section>

            <section className="mt-5 rounded-xl border border-(--be-border-subtle) bg-white p-6">
                <h2 className="text-base font-semibold text-(--be-text-primary)">Sign out</h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-(--be-text-muted)">
                    Sign out of your admin account on this device.
                </p>
                <form action={signOut} className="mt-5">
                    <Button type="submit" variant="secondary" size="lg">
                        Sign out
                    </Button>
                </form>
            </section>
        </div>
        </DashboardShell>
    );
}
