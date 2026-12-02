"use client";

import { archiveTenantAction, restoreTenantAction } from "@/app/tenants/actions";
import ConfirmSubmit from "@/app/components/ConfirmSubmit";
import { Archive, RotateCcw } from "lucide-react";

const button =
  "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition";

export default function TenantArchiveForm({
  tenantId,
  tenantName,
  archived,
}: {
  tenantId: string;
  tenantName: string;
  archived: boolean;
}) {
  if (archived) {
    return (
      <section aria-labelledby="restore-tenant-title">
        <h3 id="restore-tenant-title" className="text-sm font-semibold text-(--be-text-primary)">Archived tenant</h3>
        <p className="mt-1 text-xs leading-relaxed text-(--be-text-muted)">
          Restore {tenantName} to show them in active lists again.
        </p>
        <form action={restoreTenantAction.bind(null, tenantId)} className="mt-3">
          <button
            type="submit"
            aria-label={`Restore tenant ${tenantName}`}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-(--be-border-subtle) bg-(--be-surface) px-4 py-2 text-sm font-semibold text-(--be-success-text) transition hover:border-(--be-border-strong) hover:bg-(--be-success-surface)"
          >
            <RotateCcw size={16} /> Restore tenant
          </button>
        </form>
      </section>
    );
  }

  return (
    <section aria-labelledby="archive-tenant-title">
      <h3 id="archive-tenant-title" className="text-sm font-semibold text-(--be-text-primary)">Archive tenant</h3>
      <p className="mt-1 text-xs leading-relaxed text-(--be-text-muted)">
        Hides {tenantName} from active lists. Bills and receipt history are kept.
      </p>
      <ConfirmSubmit
        action={archiveTenantAction.bind(null, tenantId)}
        className="mt-3"
        trigger={<><Archive size={16} aria-hidden="true" /> Archive tenant</>}
        confirm={<><Archive size={16} aria-hidden="true" /> Confirm archive</>}
        prompt={<>Archive {tenantName}?</>}
        promptClassName="mb-2 text-xs leading-5 text-(--be-text-secondary)"
        actionsClassName="grid gap-2"
        triggerClassName={`${button} border-(--be-border-subtle) bg-(--be-surface) text-(--be-text-secondary) hover:border-(--be-border-strong) hover:bg-(--be-surface-hover)`}
        confirmClassName={`${button} border-(--be-action-primary) bg-(--be-action-primary) text-(--be-text-inverse) hover:bg-(--be-action-primary-hover)`}
        cancelClassName={`${button} border-(--be-border-subtle) bg-(--be-surface) text-(--be-text-secondary) hover:border-(--be-border-strong) hover:bg-(--be-surface-hover)`}
      />
    </section>
  );
}
