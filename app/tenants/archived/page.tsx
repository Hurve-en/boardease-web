import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import DashboardShell from "@/app/components/dashboard/DashboardShell";
import { restoreTenantAction } from "@/app/tenants/actions";
import Button from "@/app/components/ui/Button";
import PageFrame from "@/app/components/ui/PageFrame";
import { verifyAdmin } from "@/lib/dal";
import { getArchivedTenants } from "@/lib/tenants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Archived tenants" };

function displayDate(iso: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Manila",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function ArchivedTenantsPage({
  searchParams,
}: {
  searchParams: Promise<{ archive_error?: string; tenant_notice?: string }>;
}) {
  await verifyAdmin();
  const params = await searchParams;
  const notice = params.archive_error === "1" ? "archive_error" : params.tenant_notice === "restored" ? "restored" : null;
  const archived = await getArchivedTenants();

  return (
    <DashboardShell section="TENANTS">
      <PageFrame>
        <Link href="/tenants" className="tenant-back-link">
          <ArrowLeft size={15} aria-hidden="true" /> Tenants
        </Link>
        <section className="tenant-page-heading">
          <div>
            <h1>Archived tenants</h1>
            <p className="welcome-copy">
              Former tenants. Their bills, payments, and receipts stay in history.
            </p>
          </div>
        </section>

        {notice && (
          <p className={`tenant-action-feedback${notice === "archive_error" ? " is-error" : ""}`} role="status">
            {notice === "restored"
              ? "Tenant restored. They’re back in the tenants list and ready for a room."
              : "The tenant could not be updated. Refresh and try again."}
          </p>
        )}

        <section className="room-list-panel panel" aria-labelledby="archived-list-title">
          <div className="room-list-header">
            <h2 id="archived-list-title">All archived</h2>
            <span className="tenants-count">
              {archived.length} {archived.length === 1 ? "tenant" : "tenants"}
            </span>
          </div>

          <div className="tenants-table-wrap">
            <table className="tenants-table" aria-labelledby="archived-list-title">
              <thead>
                <tr>
                  <th>Tenant / contact</th>
                  <th>Last room</th>
                  <th>Archived</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {archived.map((tenant) => (
                  <tr key={tenant.id}>
                    <td>
                      <span className="tenant-select">
                        <span className="tenant-table-name">{tenant.name || "Unnamed tenant"}</span>
                        <span>{tenant.contactNumber || "Contact not provided"}</span>
                      </span>
                    </td>
                    <td data-label="Last room">{tenant.lastRoomNumber ?? "—"}</td>
                    <td data-label="Archived">{displayDate(tenant.archivedAt)}</td>
                    <td className="tenant-row-action">
                      <form action={restoreTenantAction.bind(null, tenant.id)}>
                        <input type="hidden" name="from" value="archived" />
                        <Button
                          type="submit"
                          variant="secondary"
                          className="text-(--be-success-text)"
                          aria-label={`Restore ${tenant.name || "tenant"}`}
                        >
                          <RotateCcw size={14} aria-hidden="true" /> Restore
                        </Button>
                      </form>
                    </td>
                  </tr>
                ))}
                {archived.length === 0 && (
                  <tr>
                    <td className="tenant-empty" colSpan={4}>
                      No archived tenants. Tenants you archive will show up here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </PageFrame>
    </DashboardShell>
  );
}
