export default function StatSkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <section className="room-stat-grid page-skeleton-stat-grid" aria-busy="true" aria-label="Loading summary">
      {Array.from({ length: count }, (_, index) => (
        <div className="room-stat-card" key={index} aria-hidden="true">
          <span className="tenant-skeleton-block page-skeleton-stat-icon" />
          <span className="page-skeleton-stat-copy">
            <span className="tenant-skeleton-block" />
            <span className="tenant-skeleton-block" />
          </span>
        </div>
      ))}
    </section>
  );
}
