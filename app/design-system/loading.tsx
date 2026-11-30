export default function Loading() {
  return (
    <main className="design-loading" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading design system…</span>
      <span className="tenant-skeleton-block design-loading-eyebrow" aria-hidden="true" />
      <span className="tenant-skeleton-block design-loading-title" aria-hidden="true" />
      <span className="tenant-skeleton-block design-loading-lead" aria-hidden="true" />
      <div className="design-loading-grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => <span key={index} className="tenant-skeleton-block design-loading-card" />)}
      </div>
    </main>
  );
}
