"use client";

import {
  CreditCard,
  DoorOpen,
  History,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  UserRound,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import NavHighlight from "./NavHighlight";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const SIDEBAR_COOKIE = "be-sidebar-collapsed";

type NavItem = { label: string; icon: LucideIcon; href: string; matches?: string[] };

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" }],
  },
  {
    label: "Manage",
    items: [
      { label: "Rooms", icon: DoorOpen, href: "/rooms", matches: ["/room_management"] },
      { label: "Tenants", icon: UsersRound, href: "/tenants" },
    ],
  },
  {
    label: "Billing",
    items: [
      { label: "Monthly bills", icon: ReceiptText, href: "/monthly-bills" },
      { label: "Payments", icon: CreditCard, href: "/payments" },
      { label: "Bill history", icon: History, href: "/bill-history" },
    ],
  },
  {
    label: "Account",
    items: [{ label: "Account", icon: UserRound, href: "/profile" }],
  },
];

function isActive(pathname: string, item: NavItem) {
  if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return true;
  return item.matches?.some((prefix) => pathname.startsWith(prefix)) ?? false;
}

// Accessible name for the main region, from the nav item the path belongs to.
export function sectionLabel(pathname: string) {
  const item = groups.flatMap((group) => group.items).find((entry) => isActive(pathname, entry));
  return item?.label ?? "Owner workspace";
}

export default function DashboardSidebar({ initialCollapsed = false }: { initialCollapsed?: boolean }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const sidebar = useRef<HTMLDivElement>(null);
  const animationEnd = useRef<number>(undefined);

  function toggleSidebar() {
    const nextCollapsed = !collapsed;
    // CSS transitions apply only under data-animating, so set it before the state changes.
    const element = sidebar.current;
    if (element) {
      element.dataset.animating = "true";
      window.clearTimeout(animationEnd.current);
      animationEnd.current = window.setTimeout(() => delete element.dataset.animating, 300);
    }
    setCollapsed(nextCollapsed);
    document.cookie = `${SIDEBAR_COOKIE}=${nextCollapsed ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <div ref={sidebar} className="app-sidebar" data-collapsed={collapsed}>
      <div className="app-sidebar-header">
        <Link href="/dashboard" className="app-brand" title={collapsed ? "BoardEase" : undefined}>
          <Image src="/boardease-mark.png" alt="" width={493} height={469} className="app-brand-mark" style={{ width: 26, height: "auto" }} priority />
          <span className="app-brand-label">BoardEase</span>
        </Link>
        <button
          type="button"
          className="app-sidebar-toggle"
          onClick={toggleSidebar}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          aria-expanded={!collapsed}
          aria-controls="workspace-navigation"
          title={collapsed ? "Expand navigation" : "Collapse navigation"}
        >
          <PanelLeftClose className="sidebar-desktop-icon" size={17} aria-hidden="true" />
          <PanelLeftOpen className="sidebar-desktop-icon is-collapsed" size={17} aria-hidden="true" />
          <Menu className="sidebar-mobile-icon is-collapsed" size={18} aria-hidden="true" />
          <X className="sidebar-mobile-icon" size={18} aria-hidden="true" />
        </button>
      </div>

      <nav id="workspace-navigation" className="app-nav" aria-label="Main">
        {groups.map((group) => (
          <div key={group.label} className="app-nav-group">
            <p className="app-nav-label">{group.label}</p>
            {group.items.map((item) => {
              const active = isActive(pathname, item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`app-nav-link${active ? " is-active" : ""}`}
                >
                  <NavHighlight href={item.href} active={active} />
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span className="app-nav-link-label">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="app-sidebar-foot">
      <div className="app-house" title={collapsed ? "Maple House · Boarding house" : undefined}>
        <span className="app-house-mark" aria-hidden="true">
          MH
        </span>
        <span className="app-house-details">
          <strong>Maple House</strong>
          <span>Boarding house</span>
        </span>
      </div>
      <p className="app-copyright">© {new Date().getFullYear()} BoardEase</p>
      </div>
    </div>
  );
}
