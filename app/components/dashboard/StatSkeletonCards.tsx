export default function StatSkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <section className="room-stat-grid" aria-busy="true" aria-label="Loading summary">
      {Array.from({ length: count }, (_, index) => (
        <div className="stat-card" key={index} aria-hidden="true">
          <span className="tenant-skeleton-block page-skeleton-stat-label" />
          <span className="tenant-skeleton-block page-skeleton-stat-figure" />
        </div>
      ))}
    </section>
  );
}
