"use client";

import { archiveTenantAction, restoreTenantAction } from "@/app/(admin)/tenants/actions";
import ConfirmSubmit from "@/app/components/ConfirmSubmit";
import Button from "@/app/components/ui/Button";
import { buttonClass } from "@/app/components/ui/button-class";
import { Archive, RotateCcw } from "lucide-react";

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
        <h3 id="restore-tenant-title" className="text-[12.5px] leading-[1.35] font-semibold text-(--be-text-primary)">Archived tenant</h3>
        <p className="mt-1 text-[11.5px] leading-[1.4] text-(--be-text-muted)">
          Restore {tenantName} to show them in active lists again.
        </p>
        <form action={restoreTenantAction.bind(null, tenantId)} className="mt-2">
          <Button
            type="submit"
            variant="secondary"
            aria-label={`Restore tenant ${tenantName}`}
            className="w-full text-(--be-success-text)"
          >
            <RotateCcw size={16} aria-hidden="true" /> Restore tenant
          </Button>
        </form>
      </section>
    );
  }

  return (
    <section aria-labelledby="archive-tenant-title">
      <h3 id="archive-tenant-title" className="text-[12.5px] leading-[1.35] font-semibold text-(--be-text-primary)">Archive tenant</h3>
      <p className="mt-1 text-[11.5px] leading-[1.4] text-(--be-text-muted)">
        Hides {tenantName} from active lists. Bills and receipt history are kept.
      </p>
      <ConfirmSubmit
        action={archiveTenantAction.bind(null, tenantId)}
        className="mt-2"
        trigger={<><Archive size={16} aria-hidden="true" /> Archive tenant</>}
        confirm={<><Archive size={16} aria-hidden="true" /> Confirm archive</>}
        prompt={<>Archive {tenantName}?</>}
        promptClassName="mt-1.5 mb-2 text-[11.5px] leading-[1.35] text-(--be-text-secondary)"
        actionsClassName="grid gap-2"
        triggerClassName={buttonClass({ variant: "secondary", className: "w-full" })}
        confirmClassName={buttonClass({ className: "w-full" })}
        cancelClassName={buttonClass({ variant: "secondary", className: "w-full" })}
      />
    </section>
  );
}
