import DashboardShell from "@/app/components/dashboard/DashboardShell";

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <span className={`tenant-skeleton-block ${className}`} aria-hidden="true" />;
}

export default function TenantsLoading() {
  return (
    <DashboardShell loading section="TENANTS">
      <div className="dashboard-content tenant-skeleton" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading tenants…</span>
        <section className="tenant-page-heading" aria-hidden="true">
          <div>
            <SkeletonBlock className="tenant-skeleton-title" />
            <SkeletonBlock className="tenant-skeleton-description" />
          </div>
          <SkeletonBlock className="tenant-skeleton-button" />
        </section>

        <div className="tenants-layout" aria-hidden="true">
          <div className="tenant-directory-toolbar">
            <SkeletonBlock className="tenant-skeleton-count" />
            <SkeletonBlock className="tenant-skeleton-summary" />
          </div>
          <div className="tenants-directory-column">
            <div className="tenant-skeleton-table">
              <div className="tenant-skeleton-table-head">
                {Array.from({ length: 4 }, (_, index) => <SkeletonBlock key={index} className="tenant-skeleton-cell" />)}
              </div>
              {Array.from({ length: 5 }, (_, row) => (
                <div className="tenant-skeleton-row" key={row}>
                  {Array.from({ length: 4 }, (_, column) => <SkeletonBlock key={column} className="tenant-skeleton-cell" />)}
                </div>
              ))}
            </div>
          </div>

          <div className="tenant-side-column">
            <section className="tenant-skeleton-profile">
              <div className="tenant-skeleton-profile-head">
                <SkeletonBlock className="tenant-skeleton-avatar" />
                <div>
                  <SkeletonBlock className="tenant-skeleton-name" />
                  <SkeletonBlock className="tenant-skeleton-subtitle" />
                </div>
                <SkeletonBlock className="tenant-skeleton-status" />
              </div>
              <div className="tenant-skeleton-details">
                <div className="tenant-skeleton-detail is-wide"><SkeletonBlock className="tenant-skeleton-detail-label" /><SkeletonBlock className="tenant-skeleton-detail-value" /></div>
                <div className="tenant-skeleton-detail"><SkeletonBlock className="tenant-skeleton-detail-label" /><SkeletonBlock className="tenant-skeleton-detail-value" /></div>
                <div className="tenant-skeleton-detail"><SkeletonBlock className="tenant-skeleton-detail-label" /><SkeletonBlock className="tenant-skeleton-detail-value" /></div>
                <div className="tenant-skeleton-detail is-wide"><SkeletonBlock className="tenant-skeleton-detail-label" /><div className="tenant-skeleton-stay-range"><SkeletonBlock className="tenant-skeleton-detail-value" /><SkeletonBlock className="tenant-skeleton-detail-value" /></div></div>
                <div className="tenant-skeleton-detail"><SkeletonBlock className="tenant-skeleton-detail-label" /><SkeletonBlock className="tenant-skeleton-detail-value" /></div>
                <div className="tenant-skeleton-detail"><SkeletonBlock className="tenant-skeleton-detail-label" /><SkeletonBlock className="tenant-skeleton-detail-value" /></div>
              </div>
              <SkeletonBlock className="tenant-skeleton-management" />
            </section>
            <section className="tenant-skeleton-assignment">
              <SkeletonBlock className="tenant-skeleton-panel-title" />
              <div className="tenant-skeleton-room-field">
                <SkeletonBlock className="tenant-skeleton-detail-label" />
                <SkeletonBlock className="tenant-skeleton-input" />
              </div>
              <div className="tenant-skeleton-date-fields">
                {Array.from({ length: 2 }, (_, index) => <div className="tenant-skeleton-date-field" key={index}><SkeletonBlock className="tenant-skeleton-detail-label" /><SkeletonBlock className="tenant-skeleton-input" /></div>)}
              </div>
              <div className="tenant-skeleton-assignment-actions">
                <SkeletonBlock className="tenant-skeleton-submit" />
                <SkeletonBlock className="tenant-skeleton-cancel" />
              </div>
            </section>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
