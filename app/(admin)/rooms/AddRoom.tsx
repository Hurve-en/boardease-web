"use client";

import HouseField from "./HouseField";
import Badge from "@/app/components/ui/Badge";
import Button from "@/app/components/ui/Button";
import Input from "@/app/components/ui/Field";
import PageFrame from "@/app/components/ui/PageFrame";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const ROOMS_PATH = "/rooms";

type Errors = {
  identifier?: string;
  rent?: string;
  capacity?: string;
  form?: string; // general error from the server
};

type FormValues = {
  roomNumber: string;
  monthlyRent: string;
  maxOccupancy: string;
};

export default function AddRoomForm({houses}: {houses: {name: string}[]}) {
  const router = useRouter();
  const [form, setForm] = useState<FormValues>({
    roomNumber: "",
    monthlyRent: "",
    maxOccupancy: "1",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  // Number of invalid fields (the server-wide message is counted separately)
  const errorCount = [errors.identifier, errors.rent, errors.capacity].filter(
    Boolean
  ).length;
  const showBanner = errorCount > 0 || Boolean(errors.form);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const next: Errors = {};
    const boardingHouseName = String(new FormData(event.currentTarget).get("boardingHouseName") ?? "").trim();
    if (!boardingHouseName) next.form = "Enter a boarding-house name.";
    const rent = Number(form.monthlyRent.replace(/,/g, ""));
    const capacity = Number(form.maxOccupancy);

    if (!form.roomNumber.trim()) {
      next.identifier = "Enter a room identifier.";
    }
    if (!form.monthlyRent.trim() || !Number.isFinite(rent) || rent <= 0) {
      next.rent = "Enter a valid amount greater than ₱0.00.";
    }
    if (!Number.isInteger(capacity) || capacity < 1) {
      next.capacity = "Enter a whole number of at least 1.";
    }

    setErrors(next); // entries stay in the inputs
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardingHouseName,
          roomNumber: form.roomNumber.trim(),
          monthlyRent: rent,
          maxOccupancy: capacity,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = data.error || "Unable to create room.";
        // Assumes your API answers 409 when the room already exists.
        // If it uses another status, change the number here.
        if (response.status === 409) {
          setErrors({ identifier: message });
        } else {
          setErrors({ form: message });
        }
        return;
      }

      router.push(ROOMS_PATH);
      router.refresh();
    } catch {
      setErrors({
        form: "Unable to create room. Check your connection and try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageFrame>
        <h1>
          Add room
        </h1>
        <p>
          Create a room and choose its boarding house. Assign a tenant after saving.
        </p>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          {/* Form card */}
          <form
            onSubmit={submit}
            noValidate
            className="rounded-2xl border border-(--be-border-subtle) bg-white p-5"
          >
            <h2 className="text-base font-semibold text-(--be-text-primary)">
              Room details
            </h2>
            <p className="mt-1 text-[13px] text-(--be-text-muted)">
              All fields are required. All amounts are in Philippine pesos
              (PHP).
            </p>

            {showBanner && (
              <div
                role="alert"
                className="mt-5 flex gap-3 rounded-lg bg-(--be-danger-surface) px-4 py-3.5 text-(--be-danger-text)"
              >
                <svg
                  className="mt-0.5 shrink-0"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </svg>
                <div>
                  <p className="text-[13px] font-semibold">Room not saved</p>
                  <p className="mt-0.5 text-xs">
                    {errorCount > 0
                      ? `Fix the ${errorCount} field${
                          errorCount > 1 ? "s" : ""
                        } below, then save again. Your entries have been kept.`
                      : errors.form}
                  </p>
                </div>
              </div>
            )}

            <HouseField houses={houses} />

            <Input
              id="identifier"
              label="Room identifier"
              error={errors.identifier}
              requiredMark
              required
              className="mt-5"
              type="text"
              value={form.roomNumber}
              onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
            />
            <Input
              id="rent"
              label="Monthly rent (PHP)"
              error={errors.rent}
              requiredMark
              required
              className="mt-5"
              type="text"
              inputMode="decimal"
              value={form.monthlyRent}
              onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
              onBlur={() => {
                const n = Number(form.monthlyRent.replace(/,/g, ""));
                if (form.monthlyRent.trim() && Number.isFinite(n) && n >= 0) {
                  setForm((f) => ({ ...f, monthlyRent: n.toFixed(2) }));
                }
              }}
            />
            <Input
              id="capacity"
              label="Max occupancy"
              error={errors.capacity}
              requiredMark
              required
              className="mt-5"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={form.maxOccupancy}
              onChange={(e) => setForm({ ...form, maxOccupancy: e.target.value })}
            />

            {/* Actions */}
            <div className="mt-6 flex items-center justify-end gap-3 border-t border-(--be-border-subtle) pt-5">
              <Button variant="ghost" size="lg" onClick={() => router.push(ROOMS_PATH)}>
                Cancel
              </Button>
              <Button type="submit" size="lg" disabled={saving}>
                {saving ? "Saving…" : "Save room"}
              </Button>
            </div>
          </form>

          {/* Side cards */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-(--be-border-subtle) bg-white p-5">
              <h2 className="text-base font-semibold text-(--be-text-primary)">
                Occupancy after saving
              </h2>
              <Badge tone="success" className="mt-4">Available</Badge>
              <p className="mt-5 text-[13px] leading-relaxed text-(--be-text-muted)">
                New rooms have no tenant assignment and start as Available.
                Occupancy updates from tenant assignments, not a room setting.
              </p>
              <p className="mt-5 text-[13px] font-semibold text-(--be-action-primary)">
                Save first, then assign a tenant
              </p>
            </div>

            <div className="flex gap-3 rounded-2xl bg-(--be-surface-muted) p-4 text-(--be-text-secondary)">
              <svg
                className="mt-0.5 shrink-0"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
              <div>
                <p className="text-[13px] font-semibold text-(--be-brand-deep)">
                  Monthly rent
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  The monthly rent entered here is used when creating a bill.
                  Keep room rent up to date before billing.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <p className="mt-5 text-xs text-(--be-text-muted)">
          A room is added only after a successful save. Cancel returns to Rooms
          without creating a room.
        </p>
    </PageFrame>
  );
}