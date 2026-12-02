import WorkspaceContent from "./WorkspaceContent";
import NotificationBell from "./NotificationBell";
import { verifyAdmin } from "@/lib/dal";
import { cookies } from "next/headers";
import DashboardSidebar from "./DashboardSidebar";
import ZoomToggle from "./ZoomToggle";
import { ZOOM_COOKIE } from "./zoom";
import { getAdminAccount } from "@/lib/admin-account";

const SIDEBAR_COOKIE = "be-sidebar-collapsed";

type DashboardShellProps = {
  section: string;
  loading?: boolean;
  children: React.ReactNode;
};

const SECTION_LABEL: Record<string, string> = {
  DASHBOARD: "Dashboard",
  ROOMS: "Rooms",
  TENANTS: "Tenants",
  "MONTHLY BILLS": "Monthly bills",
  PAYMENTS: "Payments",
  BILL_HISTORY: "Bill history",
  PROFILE: "Account",
};

function displayNameFromEmail(email: string) {
  const local = email.split("@")[0] ?? "";
  const words = local.split(/[._-]+/).filter(Boolean);
  if (words.length === 0) return "Owner";
  return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

const initialsOf = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default async function DashboardShell({ section, children, loading = false }: DashboardShellProps) {
  const admin = await verifyAdmin();
  const profile = await getAdminAccount(admin.userId);
  const name = profile?.name.trim() || displayNameFromEmail(admin.email);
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
            <span className="app-account-avatar" aria-hidden="true">
              {initialsOf(name)}
            </span>
            <span className="app-account-text" title={admin.email}>
              <strong>{name}</strong>
              <span>Owner</span>
            </span>
            <span className="app-topbar-divider" aria-hidden="true" />
            <NotificationBell key={admin.userId} account={admin.userId} />
            <ZoomToggle initialZoomed={zoomed} />
          </div>
        </header>
        {loading ? (
          <main id="content" tabIndex={-1} className="app-content" aria-label={SECTION_LABEL[section]}>{children}</main>
        ) : (
          <WorkspaceContent label={SECTION_LABEL[section] ?? "Owner workspace"}>{children}</WorkspaceContent>
        )}
      </div>
    </div>
  );
}
