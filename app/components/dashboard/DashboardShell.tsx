import { Suspense } from "react";
import { cookies } from "next/headers";
import WorkspaceContent from "./WorkspaceContent";
import NotificationBell from "./NotificationBell";
import { verifyAdmin } from "@/lib/dal";
import DashboardSidebar from "./DashboardSidebar";
import ZoomToggle from "./ZoomToggle";
import { ZOOM_COOKIE } from "./zoom";
import { getAdminDisplayName } from "@/lib/admin-account";

const SIDEBAR_COOKIE = "be-sidebar-collapsed";

const initialsOf = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

// Session and profile lookups stream in behind a placeholder so the frame and
// page content are not held back. Each page still runs verifyAdmin() itself.
async function AccountMenu() {
  const admin = await verifyAdmin();
  const name = await getAdminDisplayName(admin);

  return (
    <>
      <span className="app-account-avatar" aria-hidden="true">
        {initialsOf(name)}
      </span>
      <span className="app-account-text" title={admin.email}>
        <strong>{name}</strong>
        <span>Owner</span>
      </span>
      <span className="app-topbar-divider" aria-hidden="true" />
      <NotificationBell key={admin.userId} account={admin.userId} />
    </>
  );
}

function AccountMenuFallback() {
  return (
    <>
      <span className="app-account-avatar" aria-hidden="true" />
      <span className="app-account-text" aria-hidden="true">
        <span className="tenant-skeleton-block" style={{ width: 96, height: 12 }} />
      </span>
      <span className="app-topbar-divider" aria-hidden="true" />
    </>
  );
}

export default async function DashboardShell({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const zoomed = cookieStore.get(ZOOM_COOKIE)?.value === "1";
  const sidebarCollapsed = cookieStore.get(SIDEBAR_COOKIE)?.value === "1";

  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Manila",
  }).format(new Date());

  return (
    <div className={zoomed ? "app-shell is-zoomed" : "app-shell"}>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <DashboardSidebar initialCollapsed={sidebarCollapsed} />
      <div className="app-main">
        <header className="app-topbar">
          <p className="app-topbar-date">{today}</p>
          <div className="app-account">
            <Suspense fallback={<AccountMenuFallback />}>
              <AccountMenu />
            </Suspense>
            <ZoomToggle initialZoomed={zoomed} />
          </div>
        </header>
        <WorkspaceContent>{children}</WorkspaceContent>
      </div>
    </div>
  );
}
