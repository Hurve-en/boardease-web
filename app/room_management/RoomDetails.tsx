import Link from "next/link";
import { DoorOpen, Info, User } from "lucide-react";
import ConfirmSubmit from "@/app/components/ConfirmSubmit";
import Badge from "@/app/components/ui/Badge";
import { buttonClass } from "@/app/components/ui/button-class";
import PageFrame from "@/app/components/ui/PageFrame";
import styles from "./RoomDetails.module.css";
import { endRoomAssignment } from "./actions";

export type RoomDetailsProps = {
  room: {
    id: string;
    identifier: string;
    monthly_rent: number;
    max_occupancy?: number;
  };
  property: { name: string };
  occupancy: number;
  tenant?: { full_name: string } | null;
  assignment?: { start_date: string; end_date: string } | null;
  currentBill?: {
    totalAmount: number;
    outstandingBalance: number;
    status: string;
    dueDate: string;
  } | null;
};

const php = (n: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(n);

const day = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export default function RoomDetails({
  room,
  property,
  occupancy,
  tenant,
  assignment,
  currentBill,
}: RoomDetailsProps) {
  const occupied = !!(tenant && assignment);
  const statusBadge = <Badge tone={occupied ? "neutral" : "success"}>{occupied ? "Occupied" : "Available"}</Badge>;
  const maxOccupancy = room.max_occupancy ?? 1;
  const assignHref = `/tenants?room=${room.id}`;

  return (
    <PageFrame className={styles.root}>
        <div className={styles.head}>
          <div>
            <h1>{room.identifier}</h1>
            <div className={styles.sub}>{property.name}</div>
          </div>
          <Link className={buttonClass({ variant: "secondary" })} href={`/rooms/${room.id}/edit`}>
            Edit room
          </Link>
        </div>

        <div className={styles.grid}>
          <div className={styles.stack}>
            <section className={styles.card} aria-labelledby="assign-h">
              <h2 id="assign-h">Current assignment</h2>
              <p className={styles.desc}>The tenant currently assigned to this room.</p>

              <div className={styles.tenant}>
                <div className={styles.avatar}><User size={18} strokeWidth={1.5} aria-hidden="true" /></div>
                <div>
                  <div className={styles.name}>{occupied ? tenant!.full_name : "No tenant assigned"}</div>
                  <div className={styles.role}>{occupied ? "Current tenant" : "This room is open for a new tenant."}</div>
                </div>
                <span className={styles.tenantStatus}>{statusBadge}</span>
              </div>

              <dl className={styles.rows}>
                <div className={styles.row}>
                  <dt>Assignment start</dt>
                  <dd>{occupied ? day(assignment!.start_date) : "—"}</dd>
                </div>
                <div className={styles.row}>
                  <dt>Assignment ends</dt>
                  <dd>{occupied ? day(assignment!.end_date) : "—"}</dd>
                </div>
                <div className={styles.row}>
                  <dt>Occupancy</dt>
                  <dd>{occupancy} / {maxOccupancy} occupants</dd>
                </div>
              </dl>

              <div className={styles.foot}>
                <span>Capacity: {maxOccupancy} {maxOccupancy === 1 ? "person" : "people"}.</span>
                {occupied && (
                  <ConfirmSubmit
                    action={endRoomAssignment}
                    className={styles.endForm}
                    trigger="End assignment"
                    confirm="Confirm end"
                    prompt={<>End {tenant!.full_name}&rsquo;s assignment?</>}
                    promptClassName={styles.endPrompt}
                    actionsClassName={styles.endActions}
                    triggerClassName={buttonClass({ variant: "danger" })}
                    confirmClassName={buttonClass({ className: "bg-(--be-danger-text) hover:brightness-90" })}
                    cancelClassName={buttonClass({ variant: "secondary" })}
                  >
                    <input type="hidden" name="roomId" value={room.id} />
                  </ConfirmSubmit>
                )}
              </div>
            </section>

            <section className={styles.card} aria-labelledby="bill-h">
              <h2 id="bill-h">Monthly billing</h2>
              <p className={styles.desc}>The room’s monthly rent is used when creating a bill.</p>
              <dl className={`${styles.rows} ${styles.rowsPlain}`}>
                <div className={styles.row}>
                  <dt>Monthly rent (PHP)</dt>
                  <dd>{php(room.monthly_rent)}</dd>
                </div>
                {currentBill && (
                  <>
                    <div className={styles.row}>
                      <dt>Current bill</dt>
                      <dd>{php(currentBill.totalAmount)}</dd>
                    </div>
                    <div className={styles.row}>
                      <dt>Outstanding</dt>
                      <dd>{php(currentBill.outstandingBalance)}</dd>
                    </div>
                  </>
                )}
              </dl>
              <p className={styles.footText}>
                To update the room identifier or monthly rent, choose Edit room. Tenant assignment stays unchanged.
              </p>
            </section>
          </div>

          <aside className={styles.stack} aria-label="Room summary">
            <div className={`${styles.card} ${styles.summary}`}>
              <div className={styles.summaryTop}>
                <h3>{room.identifier}</h3>
                <DoorOpen className={styles.door} size={16} strokeWidth={1.5} aria-hidden="true" />
              </div>
              {statusBadge}
              <div className={styles.who}>{occupied ? tenant!.full_name : "No tenant assigned"}</div>
              {occupied && <div className={styles.since}>Since {day(assignment!.start_date)}</div>}
              <div className={styles.lbl}>Occupancy</div>
              <div className={styles.rent}>{occupancy} / {maxOccupancy}</div>
              <hr />
              <div className={styles.lbl}>Monthly rent</div>
              <div className={styles.rent}>{php(room.monthly_rent)}</div>
              <Link className={buttonClass({ variant: "secondary", size: "lg", className: "mt-4 w-full" })} href={assignHref}>
                Manage assignment
              </Link>
            </div>

            <div className={styles.note} role="note">
              <Info className={styles.noteIcon} size={16} strokeWidth={1.5} aria-hidden="true" />
              <div>
                <strong>Status follows assignment</strong>
                <p>Occupancy isn’t edited on the room. Assign a tenant to mark it occupied; end the assignment to make it available.</p>
              </div>
            </div>
          </aside>
        </div>
    </PageFrame>
  );
}
