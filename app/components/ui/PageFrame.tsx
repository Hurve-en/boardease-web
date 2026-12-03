import type { ReactNode } from "react";

/** The padded frame every page inside the app shell sits in. */
export default function PageFrame({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={["dashboard-content", className].filter(Boolean).join(" ")}>{children}</div>;
}
