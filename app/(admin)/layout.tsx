import DashboardShell from "@/app/components/dashboard/DashboardShell";

// Shared owner frame. Layouts don't re-render on navigation, so every page
// and server action under this group still calls verifyAdmin() itself.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
