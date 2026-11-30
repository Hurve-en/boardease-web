export default function AuthPageLoading({ kind = "login" }: { kind?: "login" | "forgot" | "reset" }) {
  const fields = kind === "forgot" ? 1 : 2;
  return (
    <main className="auth-page-skeleton" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page…</span>
      <div className="auth-page-skeleton-brand" aria-hidden="true">
        <span className="auth-skeleton-mark" />
        <span className="auth-skeleton-line is-wide" />
        <span className="auth-skeleton-line is-short" />
        <span className="auth-skeleton-image" />
      </div>
      <section className="auth-page-skeleton-form" aria-hidden="true">
        <div className="auth-skeleton-form-inner">
          <span className="auth-skeleton-heading" />
          <span className="auth-skeleton-description" />
          {Array.from({ length: fields }, (_, index) => (
            <div className="auth-skeleton-field" key={index}>
              <span className="auth-skeleton-label" />
              <span className="auth-skeleton-input" />
            </div>
          ))}
          <span className="auth-skeleton-submit" />
          <span className="auth-skeleton-footer" />
        </div>
      </section>
    </main>
  );
}
