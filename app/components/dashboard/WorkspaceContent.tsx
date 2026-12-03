"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { sectionLabel } from "./DashboardSidebar";

// The shared layout keeps this mounted. Remember the previous route for directional motion.
let lastPath = "";

function pageOffset(previous: string, next: string) {
  // Room detail and list pages use different route roots.
  const from = previous.replace(/^\/room_management\b/, "/rooms");
  const to = next.replace(/^\/room_management\b/, "/rooms");
  if (from && to.startsWith(from + "/")) return "translateX(8px)";
  if (to && from.startsWith(to + "/")) return "translateX(-8px)";
  return "translateY(6px)";
}

export default function WorkspaceContent({ children }: { children: ReactNode }) {
  const path = usePathname();
  const main = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = main.current;
    if (!element || lastPath === path) return;
    const previous = lastPath;
    lastPath = path;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const transform = pageOffset(previous, path);
    const animation = element.animate(
      [{ opacity: 0.45, transform }, { opacity: 1, transform: "none" }],
      { duration: 330, easing: "ease-in-out" },
    );
    return () => animation.cancel();
  }, [path]);

  return <main id="content" tabIndex={-1} ref={main} className="app-content" aria-label={sectionLabel(path)}>{children}</main>;
}
