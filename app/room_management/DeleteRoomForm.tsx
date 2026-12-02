"use client";

import { deleteRoomAction } from "@/app/room_management/actions";
import ConfirmSubmit from "@/app/components/ConfirmSubmit";
import { Trash2 } from "lucide-react";

const button =
  "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition";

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
        triggerClassName={`${button} border-(--be-border-subtle) bg-(--be-surface) text-(--be-danger-text) hover:border-(--be-border-strong) hover:bg-(--be-danger-surface)`}
        confirmClassName={`${button} border-(--be-danger-text) bg-(--be-danger-text) text-(--be-text-inverse) hover:brightness-90`}
        cancelClassName={`${button} border-(--be-border-subtle) bg-(--be-surface) text-(--be-text-secondary) hover:border-(--be-border-strong) hover:bg-(--be-surface-hover)`}
      />
    </section>
  );
}
