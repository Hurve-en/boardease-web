"use client";

import HouseField from "./HouseField";

import { editRoomDetails } from "./actions";
import DeleteRoomForm from "./DeleteRoomForm";
import Badge from "@/app/components/ui/Badge";
import Button from "@/app/components/ui/Button";
import { buttonClass } from "@/app/components/ui/button-class";
import Input, { Field, controlProps } from "@/app/components/ui/Field";
import PageFrame from "@/app/components/ui/PageFrame";
import type { UpdateActionState } from "@/lib/room_management";
import Link from "next/link";
import { useActionState, useState } from "react";
import { money } from "@/lib/format";

type FormValues = {
  roomName: string;
  monthlyRent: string;
  maxOccupancy: string;
};

const initialState: UpdateActionState = { success: false };

export default function EditRoomForm({
  room, houses,
}: {
  houses: {name: string}[];
  room: {
    boardingHouseName: string | null;
    id: string;
    identifier: string;
    monthly_rent: number;
    max_occupancy: number;
  };
}) {
  const [state, formAction, pending] = useActionState(
    editRoomDetails,
    initialState
  );

  const [form, setForm] = useState<FormValues>({
    roomName: room.identifier,
    monthlyRent: String(room.monthly_rent),
    maxOccupancy: String(room.max_occupancy),
  });

  return (
    <PageFrame>
      <h1>
        Edit room
      </h1>
      <p>
        Update the details for {room.identifier}. Tenant assignment stays unchanged.
      </p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <form
          action={formAction}
          className="overflow-hidden rounded-2xl border border-(--be-border-subtle) bg-white"
        >
          <input type="hidden" name="roomId" value={room.id} />
          <p role="status" className="sr-only">
            {state.success ? state.message : ""}
          </p>

          <div className="px-6 pb-4 pt-5">
            <h2 className="text-base font-semibold text-(--be-text-primary)">Room details</h2>
            <p className="mt-1 text-[13px] text-(--be-text-muted)">
              All amounts are in Philippine pesos (PHP).
            </p>
          </div>

          <div className="space-y-5 border-t border-(--be-border-subtle) px-6 py-6">
            <HouseField houses={houses} value={room.boardingHouseName} />
            <Input
              id="roomName"
              label="Room identifier"
              type="text"
              name="roomName"
              value={form.roomName}
              onChange={(e) => setForm({ ...form, roomName: e.target.value })}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="monthlyRent" label="Monthly rent (PHP)">
                <div className="relative">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 mt-1.5 flex items-center text-sm text-(--be-text-muted)">₱</span>
                  <input
                    {...controlProps({ id: "monthlyRent", className: "pl-7" })}
                    type="text"
                    inputMode="decimal"
                    name="monthlyRent"
                    value={form.monthlyRent}
                    onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                  />
                </div>
              </Field>

              <Input
                id="maxOccupancy"
                label="Max occupancy"
                type="text"
                inputMode="numeric"
                name="maxOccupancy"
                value={form.maxOccupancy}
                onChange={(e) => setForm({ ...form, maxOccupancy: e.target.value.replace(/\D/g, "") })}
              />
            </div>

            {state.error && (
              <p role="alert" className="rounded-lg bg-(--be-danger-surface) px-3 py-2 text-sm text-(--be-danger-text)">
                {state.error}
              </p>
            )}
            {state.success && (
              <p aria-hidden="true" className="rounded-lg bg-(--be-success-surface) px-3 py-2 text-sm text-(--be-success-text)">
                {state.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-(--be-border-subtle) bg-(--be-surface-subtle) px-6 py-4">
            <Link
              href={`/room_management/${room.id}`}
              className={buttonClass({ variant: "secondary", size: "lg" })}
            >
              Back to room details
            </Link>
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>

        <aside className="flex h-full flex-col">
          <div className="rounded-2xl border border-(--be-border-subtle) bg-(--be-surface-muted) p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-(--be-action-primary)">Room summary</h2>
            <Badge tone="success">Current</Badge>
            </div>
            <dl className="space-y-3 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-(--be-text-muted)">Room</dt>
                <dd className="font-semibold text-(--be-text-primary)">{room.identifier}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-(--be-text-muted)">Monthly rent</dt>
                <dd className="font-semibold text-(--be-text-primary)">{money(room.monthly_rent)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-(--be-text-muted)">Max occupancy</dt>
                <dd className="font-semibold text-(--be-text-primary)">{room.max_occupancy} people</dd>
              </div>
            </dl>
            <p className="mt-5 border-t border-(--be-brand-light) pt-4 text-xs leading-relaxed text-(--be-text-muted)">
              Editing room details does not change the current tenant assignment.
            </p>
          </div>
          <div className="mt-5">
            <DeleteRoomForm roomId={room.id} roomName={room.identifier} />
          </div>
        </aside>
      </div>
    </PageFrame>
  );
}
