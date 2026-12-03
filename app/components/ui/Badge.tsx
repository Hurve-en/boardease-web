import type { ReactNode } from "react";

export type BadgeTone = "paid" | "partial" | "unpaid" | "success" | "warning" | "danger" | "neutral";

export default function Badge({
  tone,
  className,
  children,
}: {
  tone: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return <span className={["be-badge", `is-${tone}`, className].filter(Boolean).join(" ")}>{children}</span>;
}
