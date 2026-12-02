"use client";

import { useMemo, useState } from "react";
import { assignRoomAction } from "@/app/tenants/actions";
import TenantArchiveForm from "@/app/tenants/TenantArchiveForm";

type Tenant = {
  id: string;
  name: string;
  email: string;
  contactNumber: string;
  roomNumber: string | null;
  boardingHouseName: string;
  monthlyRent: number | null;
  status: "active" | "inactive" | "archived";
  startDate: string;
  createdAt: string;
  endDate: string | null;
};

type Room = {
  boardingHouseName: string | null;
  roomId: string;
  roomNumber: string;
  monthlyRent: number;
};

function todayInManila() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function dayAfter(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}

function displayDate(value: string) {
  if (!value) return "Not assigned";
  // Parse and format in UTC so the calendar day never shifts with the viewer's timezone.
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function displayTimestamp(value: string) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function peso(value: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(value);
}

export function TenantTable({
  tenants,
  rooms,
}: {
  tenants: Tenant[];
  rooms: Room[];
}) {
  const [selectedId, setSelectedId] = useState(
    () => tenants.find((tenant) => tenant.status !== "archived" && !tenant.roomNumber)?.id ?? tenants.find((tenant) => tenant.status !== "archived")?.id ?? tenants[0]?.id ?? "",
  );
  const [roomId, setRoomId] = useState("");
  const [startDate, setStartDate] = useState(todayInManila);
  const [endDate, setEndDate] = useState("");
  const [message, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const setMessage = (text: string | null, type: "success" | "error" = "error") =>
    setNotice(text ? { type, text } : null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If the selected tenant was deleted (it no longer exists in props), fall back gracefully.
  const selectedTenant = useMemo(
    () => tenants.find((tenant) => tenant.id === selectedId) ?? tenants[0],
    [tenants, selectedId],
  );
  const activeSelectedId = selectedTenant?.id ?? "";

  // If the chosen room is no longer available (e.g. just assigned), treat it as unselected.
  const selectedRoom = rooms.find((room) => room.roomId === roomId);
  const activeRoomId = selectedRoom?.roomId ?? "";
  const blockedReason = !selectedTenant
    ? "Select a tenant before assigning a room."
    : rooms.length === 0
      ? "There are no available rooms to assign."
      : null;

  const activeTenants = tenants.filter((tenant) => tenant.status !== "archived");
  const activeAssignments = activeTenants.filter((tenant) => tenant.roomNumber).length;
  const readyTenants = activeTenants.length - activeAssignments;

  const roomOptions = useMemo(
    () =>
      rooms.map((room) => ({
        ...room,
        label: [room.boardingHouseName, `Room ${room.roomNumber}`]
          .filter(Boolean)
          .join(" · "),
      })),
    [rooms],
  );

  function selectTenant(id: string) {
    setSelectedId(id);
    setMessage(null);
  }

  async function handleAssignRoom() {
    if (!selectedTenant) {
      setMessage("Select a tenant first.");
      return;
    }
    if (!activeRoomId) {
      setMessage("Select an available room first.");
      return;
    }
    if (!startDate || !endDate) {
      setMessage("Choose a start date and an end date.");
      return;
    }
    // The database requires the end date to be strictly after the start date.
    if (endDate <= startDate) {
      setMessage("The end date must be after the start date.");
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const result = await assignRoomAction({
        tenant_Id: activeSelectedId,
        roomId: activeRoomId,
        start_date: startDate,
        end_date: endDate,
        status: "active",
      });
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setMessage("Room assigned successfully.", "success");
      setRoomId("");
      setEndDate("");
    } catch {
      setMessage("The room could not be assigned. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetAssignment() {
    setRoomId("");
    setStartDate(todayInManila());
    setEndDate("");
    setMessage(null);
  }

  return (
    <div className="tenants-layout">
      <div className="tenant-directory-toolbar">
        <span className="tenants-count">
          {tenants.length} {tenants.length === 1 ? "tenant" : "tenants"}
        </span>
        <p className="assignment-summary">
          {activeAssignments} active {activeAssignments === 1 ? "assignment" : "assignments"}
          {readyTenants > 0 &&
            ` · ${readyTenants} ${readyTenants === 1 ? "tenant" : "tenants"} ready for a room`}
        </p>
      </div>

      <div className="tenants-directory-column">
        <section className="tenant-directory" aria-label="Tenant list">
          <div className="tenants-table-wrap">
            <table className="tenants-table">
              <caption className="sr-only">Tenants</caption>
              <thead>
                <tr>
                  <th>Tenant / contact</th>
                  <th>Room</th>
                  <th>Since</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((tenant) => {
                  const isSelected = activeSelectedId === tenant.id;
                  return (
                    <tr
                      key={tenant.id}
                      onClick={() => selectTenant(tenant.id)}
                      className={`tenant-row${isSelected ? " is-selected" : ""}`}
                    >
                      <td>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            selectTenant(tenant.id);
                          }}
                          aria-pressed={isSelected}
                          className="tenant-select"
                        >
                          <span className="tenant-table-name">{tenant.name}</span>
                          <span>{tenant.contactNumber || "Contact not provided"}</span>
                        </button>
                      </td>
                      <td data-label="Room">{tenant.roomNumber || "—"}</td>
                      <td data-label="Since">
                        {tenant.roomNumber ? displayDate(tenant.startDate) : "Not assigned"}
                      </td>
                      <td data-label="Status">
                        <span
                          className={`tenant-status ${tenant.status === "archived" ? "is-archived" : tenant.roomNumber ? "is-active" : "is-unassigned"}`}
                        >
                          {tenant.status === "archived" ? "Archived" : tenant.roomNumber ? "Active" : "Unassigned"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {tenants.length === 0 && (
                  <tr>
                    <td className="tenant-empty" colSpan={4}>
                      No tenants to show yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>

      <div className="tenant-side-column">
        <section className="tenant-profile" aria-labelledby="tenant-profile-title">
          {selectedTenant ? (
            <>
              <header className="tenant-profile-heading">
                <span className="tenant-profile-avatar" aria-hidden="true">
                  {(selectedTenant.name.trim()[0] || "T").toUpperCase()}
                </span>
                <span className="tenant-profile-name">
                  <h2 id="tenant-profile-title">Tenant profile</h2>
                  <p>{selectedTenant.name}</p>
                </span>
                <span className={`tenant-status ${selectedTenant.status === "archived" ? "is-archived" : selectedTenant.roomNumber ? "is-active" : "is-unassigned"}`}>
                  {selectedTenant.status === "archived" ? "Archived" : selectedTenant.roomNumber ? "Active" : "Unassigned"}
                </span>
              </header>

              <div className="tenant-profile-details">
                <div className="tenant-profile-detail">
                  <span><small>Email</small>{selectedTenant.email ? <a href={`mailto:${selectedTenant.email}`}>{selectedTenant.email}</a> : <strong>Not provided</strong>}</span>
                </div>
                <div className="tenant-profile-detail">
                  <span><small>Phone number</small>{selectedTenant.contactNumber ? <a href={`tel:${selectedTenant.contactNumber}`}>{selectedTenant.contactNumber}</a> : <strong>Not provided</strong>}</span>
                </div>
                <div className="tenant-profile-detail">
                  <span><small>Current room</small><strong>{selectedTenant.roomNumber ? [selectedTenant.boardingHouseName, `Room ${selectedTenant.roomNumber}`].filter(Boolean).join(" · ") : "No room assigned"}</strong></span>
                </div>
                <div className="tenant-profile-detail tenant-profile-stay">
                  <small>Stay dates</small>
                  {selectedTenant.roomNumber ? (
                    <div className="tenant-stay-range">
                      <span><small>Start</small><strong>{displayDate(selectedTenant.startDate)}</strong></span>
                      <span><small>End</small><strong>{selectedTenant.endDate ? displayDate(selectedTenant.endDate) : "Ongoing"}</strong></span>
                    </div>
                  ) : <strong>No current stay</strong>}
                </div>
                {selectedTenant.roomNumber && selectedTenant.monthlyRent !== null && (
                  <div className="tenant-profile-detail">
                    <span><small>Monthly rent</small><strong>{peso(selectedTenant.monthlyRent)}</strong></span>
                  </div>
                )}
                <div className="tenant-profile-detail">
                  <span><small>Account created</small><strong>{displayTimestamp(selectedTenant.createdAt)}</strong></span>
                </div>
              </div>
              {selectedTenant.status === "archived" && (
                <p className="tenant-profile-note">This tenant is archived. Their bills, payments, and receipts are preserved.</p>
              )}
              {selectedTenant && (
                <details className="tenant-profile-management">
                  <summary>More tenant actions</summary>
                  <div className="assignment-danger-zone">
                    <TenantArchiveForm
                      key={selectedTenant.id}
                      tenantId={selectedTenant.id}
                      tenantName={selectedTenant.name}
                      archived={selectedTenant.status === "archived"}
                    />
                  </div>
                </details>
              )}
            </>
          ) : (
            <div className="tenant-profile-empty">
              <h2 id="tenant-profile-title">Tenant profile</h2>
              <p>Select a tenant to view their details.</p>
            </div>
          )}
        </section>

      {selectedTenant?.status !== "archived" && <aside className="assignment-panel" aria-labelledby="assign-room-title">
        <header className="assignment-heading">
          <h2 id="assign-room-title">Assign a room</h2>
        </header>

        <div className="assignment-form">
          <label className="assignment-field assignment-room">
            <span>Available room</span>
            <select
              value={activeRoomId}
              onChange={(event) => setRoomId(event.target.value)}
            >
              <option value="">Select a room</option>
              {roomOptions.map((room) => (
                <option key={room.roomId} value={room.roomId}>
                  {room.label}
                </option>
              ))}
            </select>
          </label>

          {selectedRoom && (
            <div className="assignment-rent">
              <span>Monthly rent</span>
              <strong>{peso(selectedRoom.monthlyRent)}</strong>
            </div>
          )}

          <label className="assignment-field assignment-date-field">
            <span>Start date</span>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          <label className="assignment-field assignment-date-field">
            <span>End date</span>
            <input
              type="date"
              value={endDate}
              min={startDate ? dayAfter(startDate) : undefined}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>

          {message?.type === "error" && (
            <p className="assignment-message is-error" role="alert">
              {message.text}
            </p>
          )}
          {message?.type === "success" && (
            <p className="assignment-message" aria-hidden="true">
              {message.text}
            </p>
          )}
          <p className="sr-only" role="status">
            {message?.type === "success" ? message.text : ""}
          </p>

          <div className="assignment-form-actions">
            <button
              type="button"
              className="assignment-submit"
              disabled={isSubmitting || Boolean(blockedReason)}
              aria-busy={isSubmitting}
              aria-describedby={blockedReason ? "assign-blocked" : undefined}
              onClick={() => void handleAssignRoom()}
            >
              {isSubmitting ? "Saving…" : "Save assignment"}
            </button>
            <button
              type="button"
              className="assignment-cancel"
              onClick={() => {
                resetAssignment();
              }}
            >
              Clear
            </button>
          </div>
          {blockedReason && !isSubmitting && (
            <p id="assign-blocked" className="assignment-blocked">
              {blockedReason}
            </p>
          )}
        </div>

      </aside>}
      </div>
    </div>
  );
}
