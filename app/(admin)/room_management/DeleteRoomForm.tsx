"use client";

import { deleteRoomAction } from "@/app/(admin)/room_management/actions";
import ConfirmSubmit from "@/app/components/ConfirmSubmit";
import { buttonClass } from "@/app/components/ui/button-class";
import { Trash2 } from "lucide-react";

export default function DeleteRoomForm({ roomId, roomName }: { roomId: string; roomName: string }) {
  return (
    <section aria-labelledby="delete-room-title" className="rounded-2xl border border-(--be-border-subtle) bg-(--be-surface) p-5">
      <h2 id="delete-room-title" className="text-sm font-semibold text-(--be-text-primary)">Delete room</h2>
      <p className="mt-1 text-xs leading-relaxed text-(--be-text-muted)">
        Permanently removes {roomName}. This can&apos;t be undone.
      </p>
      <ConfirmSubmit
        action={deleteRoomAction.bind(null, roomId)}
        className="mt-4"
        trigger={<><Trash2 size={16} aria-hidden="true" /> Delete room</>}
        confirm={<><Trash2 size={16} aria-hidden="true" /> Confirm delete</>}
        prompt={<>Delete {roomName} permanently?</>}
        promptClassName="mb-2 text-xs leading-5 text-(--be-text-secondary)"
        actionsClassName="grid gap-2"
        triggerClassName={buttonClass({ variant: "secondary", size: "lg", className: "w-full text-(--be-danger-text)" })}
        confirmClassName={buttonClass({ size: "lg", className: "w-full bg-(--be-danger-text) hover:brightness-90" })}
        cancelClassName={buttonClass({ variant: "secondary", size: "lg", className: "w-full" })}
      />
    </section>
  );
}
