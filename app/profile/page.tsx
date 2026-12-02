import DashboardShell from "../components/dashboard/DashboardShell";
import { verifyAdmin } from "@/lib/dal";
import { getAdminAccount } from "@/lib/admin-account";
import { notFound } from "next/navigation";
import { saveProfile } from "./action";
import Link from "next/link";
import { signOut } from "@/app/login/actions";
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
                <label className="grid gap-2 text-sm font-medium">
                Display name
                <input
                    name="name"
                    defaultValue={profile.name}
                    autoComplete="name"
                    required
                    maxLength={120}
                    className="rounded-lg border border-(--be-border-input) px-3 py-2"
                />
                </label>

                <label className="grid gap-2 text-sm font-medium">
                Email
                <input
                    value={profile.email}
                    readOnly
                    className="rounded-lg border border-(--be-border-input) bg-(--be-surface-subtle) px-3 py-2"
                />
                <span className="text-xs font-normal text-(--be-text-muted)">
                    Email changes require confirmation and aren’t included in this form.
                </span>
                </label>

                <button
                type="submit"
                className="w-fit rounded-lg bg-(--be-action-primary) px-5 py-2.5 text-sm font-semibold text-white hover:bg-(--be-action-primary-hover)"
                >
                Save changes
                </button>
            </form>
            </section>

            <section className="mt-5 rounded-xl border border-(--be-border-subtle) bg-white p-6">
                <h2 className="text-base font-semibold text-(--be-text-primary)">Password &amp; security</h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-(--be-text-muted)">
                    Request a secure password reset link by email.
                </p>
                <Link
                    href={`/forgot-password?email=${encodeURIComponent(profile.email)}`}
                    className="mt-5 inline-flex rounded-lg border border-(--be-border-subtle) px-5 py-2.5 text-sm font-semibold text-(--be-text-secondary) transition hover:bg-(--be-surface-subtle)"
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
                    <button
                        type="submit"
                        className="inline-flex rounded-lg border border-(--be-border-subtle) px-5 py-2.5 text-sm font-semibold text-(--be-text-secondary) transition hover:bg-(--be-surface-subtle)"
                    >
                        Sign out
                    </button>
                </form>
            </section>
        </div>
        </DashboardShell>
    );
}
