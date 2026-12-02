import type { ReactNode } from "react";
import { Info, type LucideIcon } from "lucide-react";

export default function StatCard({
  icon: Icon,
  label,
  hint,
  value,
  children,
}: {
  icon: LucideIcon;
  label: string;
  /** Extra explanation behind an info icon, shown on hover and keyboard focus. */
  hint?: string;
  value: ReactNode;
  /** Shown beside the figure, e.g. a Badge. */
  children?: ReactNode;
}) {
  return (
    <article className="stat-card">
      <div className="stat-card-header">
        <div className="stat-card-title">
          <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
          <h2>{label}</h2>
        </div>
        {hint && (
          <span className="stat-card-hint" tabIndex={0} role="img" aria-label={hint}>
            <Info size={14} aria-hidden="true" />
            <span className="stat-card-tip" aria-hidden="true">
              {hint}
            </span>
          </span>
        )}
      </div>
      <div className="stat-card-figure">
        <span className="stat-value">{value}</span>
        {children}
      </div>
    </article>
  );
}
